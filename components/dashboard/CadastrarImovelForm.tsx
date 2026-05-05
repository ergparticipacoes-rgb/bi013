"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  DollarSign, 
  Phone,
  CheckCircle,
  Upload,
  X,
  Video,
  Bed,
  Bath,
  Car,
  Loader2,
  GripVertical,
} from "lucide-react";
import {
  DndContext,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import imageCompression from "browser-image-compression";
import { computePropertyLimitState } from "@/lib/property-limit";
import { useMe } from "@/contexts/MeContext";
import { CARACTERISTICAS_OPCOES } from "@/lib/property-caracteristicas";
import PageHeader from "@/components/dashboard/PageHeader";
import { formatCurrencyBrInput, parseCurrencyBrToInteger } from "@/lib/currency-br";
import { apiFetch } from "@/lib/api-client";
import { extractYouTubeId } from "@/lib/youtube";
import { buildImovelJsonDataPayload, resolveImovelExternalVideoUrlForApi } from "@/lib/imovel-api-payload";

interface Imovel {
  id: string;
  titulo: string;
  tipo: string;
  finalidade: "venda" | "aluguel" | "temporada";
  cidade: string;
  bairro: string;
  descricao: string;
  areaUtil?: number;
  areaTotal?: number;
  quartos?: number;
  banheiros?: number;
  garagem?: number;
  preco: number;
  valorDiaria?: number; // Apenas para temporada
  minimoDiarias?: number; // Apenas para temporada
  fotos: string[];
  telefone: string;
  status:
    | "ativo"
    | "inativo"
    | "rascunho"
    | "pendente"
    | "publicado"
    | "pausado"
    | "rejeitado";
  destaque: boolean;
  createdAt: string;
  visualizacoes?: number;
  contatos?: number;
}

const tiposImovel = [
  "Casa",
  "Apartamento",
  "Kitnet",
  "Terreno",
  "Comercial"
];

const cidades013 = [
  "Santos",
  "São Vicente",
  "Praia Grande",
  "Guarujá",
  "Bertioga",
  "Mongaguá",
  "Itanhaém",
  "Peruíbe",
  "Cubatão"
];

export type CadastrarImovelFormVariant = "particular" | "profissional" | "operador_master";

const DASHBOARD_PATHS: Record<
  CadastrarImovelFormVariant,
  { loginRedirect: string; wrongRoleRedirect: string; imoveis: string; dashboard: string }
> = {
  particular: {
    loginRedirect: "/auth/login?redirect=/dashboard/particular/cadastrar",
    wrongRoleRedirect: "/dashboard/pro",
    imoveis: "/dashboard/particular/imoveis",
    dashboard: "/dashboard/particular",
  },
  profissional: {
    loginRedirect: "/auth/login?redirect=/dashboard/pro/cadastrar",
    wrongRoleRedirect: "/dashboard/particular",
    imoveis: "/dashboard/pro/imoveis",
    dashboard: "/dashboard/pro",
  },
  operador_master: {
    loginRedirect: "/auth/login?redirect=/dashboard/operador/cadastrar",
    wrongRoleRedirect: "/dashboard/particular",
    imoveis: "/dashboard/operador/imoveis",
    dashboard: "/dashboard/operador",
  },
};

/** Apenas nestas rotas o popup/autosave de rascunho de novo imóvel pode rodar (não edição). */
const CADASTRO_CREATE_PATH_BY_VARIANT: Record<CadastrarImovelFormVariant, string> = {
  particular: "/dashboard/particular/cadastrar",
  profissional: "/dashboard/pro/cadastrar",
  operador_master: "/dashboard/operador/cadastrar",
};

type CadastrarImovelFormProps = {
  variant: CadastrarImovelFormVariant;
  editPropertyId?: string;
  headerTitle?: string;
  headerSubtitle?: string;
  headerAction?: ReactNode;
};

type PropertyDraft = {
  formData: {
    titulo: string;
    tipo: string;
    finalidade: "venda" | "aluguel" | "temporada";
    cidade: string;
    bairro: string;
    descricao: string;
    areaUtil: string;
    areaTotal: string;
    quartos: string;
    banheiros: string;
    garagem: string;
    externalVideoUrl: string;
    preco: string;
    valorDiaria: string;
    minimoDiarias: string;
    telefone: string;
    nomeExibicao: string;
    caracteristicas: string[];
  };
  contatoModo: "padrao" | "custom";
  contatoNomeOutro: string;
  contatoWhatsappOutro: string;
  contatoEmailOutro: string;
};

type SortableThumbProps = {
  id: string;
  src: string;
  alt: string;
  isCover: boolean;
  onRemove: () => void;
};

function SortableThumb({ id, src, alt, isCover, onRemove }: SortableThumbProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="relative group touch-none cursor-grab active:cursor-grabbing"
      {...attributes}
      {...listeners}
    >
      <img src={src} alt={alt} className="h-24 w-full rounded-lg object-cover shadow-sm" />
      {isCover && (
        <span className="absolute left-1.5 top-1.5 rounded-md bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
          Capa
        </span>
      )}
      <div className="pointer-events-none absolute left-1.5 bottom-1.5 rounded-md bg-black/65 p-1 text-white">
        <GripVertical className="h-4 w-4" />
      </div>
      <button
        type="button"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        className="absolute right-1.5 top-1.5 rounded-full bg-red-500 p-1 text-white shadow-md opacity-100 md:opacity-0 md:group-hover:opacity-100"
        aria-label="Remover imagem"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export default function CadastrarImovelForm({
  variant,
  editPropertyId,
  headerTitle,
  headerSubtitle,
  headerAction,
}: CadastrarImovelFormProps) {
  const paths = DASHBOARD_PATHS[variant];
  const expectedRole =
    variant === "particular"
      ? "particular"
      : variant === "operador_master"
        ? "operador_master"
        : "profissional";
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user, loading, error } = useMe();
  const [imoveis, setImoveis] = useState<Imovel[]>([]);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    title: string;
    description?: string;
  } | null>(null);
  const [inlineSuccess, setInlineSuccess] = useState<{
    title: string;
    description?: string;
  } | null>(null);
  const [imoveisLoaded, setImoveisLoaded] = useState(false);
  const [successPropertyId, setSuccessPropertyId] = useState<string | null>(null);
  const [successPropertySlug, setSuccessPropertySlug] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitFeedback, setSubmitFeedback] = useState<{
    type: "success" | "error" | "loading" | null;
    message: string;
  }>({ type: null, message: "" });
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [draftChecked, setDraftChecked] = useState(false);
  /** Entrada via sidebar (`?from=menu`): limpar rascunho após `user.id`; não mostrar popup de restauração. */
  const pendingDraftClearFromMenuRef = useRef(false);

  useEffect(() => {
    if (!toast || toast.type !== "error") return;
    const timeout = window.setTimeout(() => setToast(null), 3800);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const [formData, setFormData] = useState({
    titulo: "",
    tipo: "",
    finalidade: "venda" as "venda" | "aluguel" | "temporada",
    cidade: "",
    bairro: "",
    descricao: "",
    areaUtil: "",
    areaTotal: "",
    quartos: "",
    banheiros: "",
    garagem: "",
    externalVideoUrl: "",
    preco: "",
    valorDiaria: "",
    minimoDiarias: "",
    fotos: [] as File[],
    telefone: "",
    nomeExibicao: "",
    caracteristicas: [] as string[],
  });

  /** operador_master / profissional — contato padrão (perfil) vs custom no anúncio */
  const [contatoModo, setContatoModo] = useState<"padrao" | "custom">("padrao");
  const [contatoNomeOutro, setContatoNomeOutro] = useState("");
  const [contatoWhatsappOutro, setContatoWhatsappOutro] = useState("");
  const [contatoEmailOutro, setContatoEmailOutro] = useState("");

  /** Fluxo único de vídeo (somente externalVideoUrl): input antes de confirmar “Adicionar vídeo”. */
  const [videoInput, setVideoInput] = useState("");
  const [videoError, setVideoError] = useState("");
  const hasExternalVideo = !!String(formData.externalVideoUrl ?? "").trim();

  /** Snapshot síncrono para o submit (evita enviar vídeo vazio se o estado do React ainda não atualizou após “Inserir vídeo”). */
  const videoFieldsRef = useRef({ stored: "", pending: "" });
  useLayoutEffect(() => {
    videoFieldsRef.current = {
      stored: String(formData.externalVideoUrl ?? "").trim(),
      pending: videoInput.trim(),
    };
  }, [formData.externalVideoUrl, videoInput]);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const dndSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 8 } })
  );

  const isCreated = searchParams.get("created") === "true";
  const isLiberado = searchParams.get("liberado") === "true";
  const editFlagParam = (searchParams.get("edit") || "").toLowerCase();
  const editModeParam = (searchParams.get("mode") || searchParams.get("modo") || "").toLowerCase();
  const queryEditFlag =
    editFlagParam === "1" ||
    editFlagParam === "true" ||
    editModeParam === "edit" ||
    editModeParam === "editar";
  const queryEditPropertyIdRaw =
    searchParams.get("imovelId") ||
    searchParams.get("id") ||
    (queryEditFlag ? searchParams.get("propertyId") : null);
  const queryEditPropertyId = queryEditPropertyIdRaw?.trim() || "";
  const resolvedEditPropertyId = !isCreated && queryEditPropertyId ? queryEditPropertyId : editPropertyId;
  const isEditing = Boolean(resolvedEditPropertyId);
  const isParticularCreateRoute = pathname === "/dashboard/particular/cadastrar";
  const isProfessionalCreateRoute = pathname === "/dashboard/pro/cadastrar";
  const isCreateDraftRoute = isParticularCreateRoute || isProfessionalCreateRoute;
  const isParticularCreateBlockedByLimit =
    variant === "particular" &&
    !isEditing &&
    isParticularCreateRoute &&
    imoveisLoaded &&
    computePropertyLimitState(user?.limiteImoveis ?? 0, imoveis).cadastroBloqueado;
  const shouldWaitParticularLimitCheck =
    variant === "particular" && isParticularCreateRoute && !isEditing && !isCreated && !imoveisLoaded;
  const shouldShowForm =
    !isCreated && !shouldWaitParticularLimitCheck && (!isParticularCreateBlockedByLimit || isEditing);
  const resolvedHeaderTitle = headerTitle ?? (isEditing ? "Editar Imóvel" : "Cadastrar Imóvel");
  const resolvedHeaderSubtitle =
    headerSubtitle ??
    (isEditing
      ? "Atualize as informações do anúncio."
      : "Preencha as informações para publicar seu anúncio.");
  useEffect(() => {
    if (variant !== "particular" || !user?.nome?.trim() || isEditing) return;
    setFormData((prev) => {
      if ((prev.nomeExibicao ?? "").trim() !== "") return prev;
      return { ...prev, nomeExibicao: user.nome.trim() };
    });
  }, [variant, user?.nome, isEditing]);

  useEffect(() => {
    if (loading) return;
    if (!user || error) {
      router.replace(paths.loginRedirect);
      return;
    }
    if (user.role !== expectedRole) {
      router.replace(paths.wrongRoleRedirect);
      return;
    }
    if (variant === "profissional" && !user.plano && (user.limiteImoveis ?? 0) <= 0) {
      router.replace("/planos?needPlan=1");
      return;
    }
    setImoveisLoaded(false);
    void loadImoveis();
  }, [loading, user, error, router, paths.loginRedirect, paths.wrongRoleRedirect, expectedRole, variant]);

  useEffect(() => {
    if (!isParticularCreateBlockedByLimit || isCreated) return;
    router.replace("/dashboard/particular/planos");
  }, [isParticularCreateBlockedByLimit, isCreated, router]);

  const loadImoveis = async () => {
    try {
      const res = await apiFetch("/api/imoveis?mine=1");
      const data = await res.json();
      if (!data.success || !Array.isArray(data.raw)) {
        setImoveis([]);
        setImoveisLoaded(true);
        return;
      }
      const mapped: Imovel[] = data.raw.map(
        (d: {
          _id: string;
          titulo: string;
          tipo: string;
          finalidade?: "venda" | "locacao" | "temporada";
          cidade: string;
          bairro?: string;
          descricao?: string;
          valor?: number;
          quartos?: number;
          banheiros?: number;
          vagas?: number;
          metragem?: number;
          imagens?: string[];
          status?: string;
          contato?: { telefone?: string };
        }) => ({
          id: d._id,
          titulo: d.titulo,
          tipo: d.tipo,
          finalidade: (d.finalidade === "locacao"
            ? "aluguel"
            : d.finalidade === "temporada"
              ? "temporada"
              : "venda") as Imovel["finalidade"],
          cidade: d.cidade,
          bairro: d.bairro || "",
          descricao: d.descricao || "",
          areaUtil: d.metragem,
          quartos: d.quartos,
          banheiros: d.banheiros,
          garagem: d.vagas,
          preco: d.valor ?? 0,
          fotos: d.imagens || [],
          telefone: d.contato?.telefone || "",
          status:
            d.status === "publicado" ||
            d.status === "pendente" ||
            d.status === "pausado" ||
            d.status === "ativo" ||
            d.status === "inativo" ||
            d.status === "rascunho" ||
            d.status === "rejeitado"
              ? d.status
              : ("inativo" as Imovel["status"]),
          destaque: false,
          createdAt: new Date().toISOString(),
        })
      );
      setImoveis(mapped);
      setImoveisLoaded(true);
    } catch {
      setImoveis([]);
      setImoveisLoaded(true);
    }
  };

  useEffect(() => {
    if (!isEditing || !resolvedEditPropertyId || !user) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await apiFetch(`/api/imoveis/${resolvedEditPropertyId}`, { cache: "no-store" });
        const data = await res.json();
        if (!res.ok || !data.success || !data.property || cancelled) return;
        const p = data.property as {
          titulo?: string;
          tipo?: string;
          finalidade?: "venda" | "locacao" | "temporada";
          cidade?: string;
          bairro?: string;
          descricao?: string;
          metragem?: number;
          quartos?: number;
          banheiros?: number;
          vagas?: number;
          valor?: number;
          caracteristicas?: string[];
          externalVideoUrl?: string;
          imagens?: string[];
          contato?: { telefone?: string; nome?: string };
        };
        const nomeContato = typeof p.contato?.nome === "string" ? p.contato.nome.trim() : "";
        setFormData((prev) => ({
          ...prev,
          titulo: p.titulo || "",
          tipo: p.tipo || "",
          finalidade: p.finalidade === "locacao" ? "aluguel" : p.finalidade === "temporada" ? "temporada" : "venda",
          cidade: p.cidade || "",
          bairro: p.bairro || "",
          descricao: p.descricao || "",
          areaUtil: p.metragem ? String(p.metragem) : "",
          quartos: p.quartos ? String(p.quartos) : "",
          banheiros: p.banheiros ? String(p.banheiros) : "",
          garagem: p.vagas ? String(p.vagas) : "",
          preco: p.valor ? formatCurrencyBrInput(String(p.valor)) : "",
          valorDiaria: p.finalidade === "temporada" && p.valor ? formatCurrencyBrInput(String(p.valor)) : "",
          externalVideoUrl: String(p.externalVideoUrl ?? "").trim(),
          telefone: p.contato?.telefone ? formatPhone(p.contato.telefone) : prev.telefone,
          nomeExibicao:
            nomeContato ||
            (typeof user?.nome === "string" && user.nome.trim() ? user.nome.trim() : prev.nomeExibicao),
          caracteristicas: Array.isArray(p.caracteristicas) ? p.caracteristicas : [],
          fotos: [],
        }));
        setVideoInput("");
        setVideoError("");
        setExistingImages(Array.isArray(p.imagens) ? p.imagens.filter((x) => typeof x === "string") : []);
      } catch {
        /* noop */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isEditing, resolvedEditPropertyId, user]);

  const FIELD_SCROLL_IDS: Record<string, string> = {
    titulo: "imovel-field-titulo",
    tipo: "imovel-field-tipo",
    cidade: "imovel-field-cidade",
    preco: "imovel-field-preco",
    descricao: "imovel-field-descricao",
    fotos: "imovel-field-fotos",
    nomeExibicao: "imovel-field-nome-exibicao",
    telefone: "imovel-field-telefone",
    contatoPadrao: "imovel-field-contato-padrao",
    contatoNomeOutro: "imovel-field-contato-nome-outro",
    contatoWhatsappOutro: "imovel-field-contato-whatsapp-outro",
    contatoEmailOutro: "imovel-field-contato-email-outro",
  };

  const validateForm = (): { ok: boolean; errorKeys: string[] } => {
    const newErrors: Record<string, string> = {};
    if (!formData.titulo.trim()) newErrors.titulo = "Título é obrigatório";
    if (!formData.tipo) newErrors.tipo = "Tipo é obrigatório";
    if (!formData.cidade) newErrors.cidade = "Cidade é obrigatória";
    if (formData.finalidade === "temporada") {
      const vd = parseCurrencyBrToInteger(formData.valorDiaria);
      if (!vd || vd <= 0) newErrors.preco = "Valor da diária é obrigatório";
    } else {
      const pr = parseCurrencyBrToInteger(formData.preco);
      if (!pr || pr <= 0) newErrors.preco = "Preço válido é obrigatório";
    }
    if (!formData.descricao.trim()) newErrors.descricao = "Descrição é obrigatória";
    if (formData.fotos.length + existingImages.length > 10) {
      newErrors.fotos = "Máximo de 10 imagens por imóvel.";
    }

    if (variant === "particular") {
      const ne = formData.nomeExibicao.trim();
      if (ne.length === 1) {
        newErrors.nomeExibicao = "Nome para exibição deve ter pelo menos 2 caracteres.";
      }
      if (!formData.telefone.trim()) {
        newErrors.telefone = "Telefone é obrigatório";
      } else {
        const phoneRegex = /^\(\d{2}\)\s\d{4,5}-\d{4}$/;
        if (!phoneRegex.test(formData.telefone)) {
          newErrors.telefone = "Formato inválido. Use: (13) 98765-4321";
        }
      }
    }

    if (variant === "profissional" && contatoModo === "padrao" && user) {
      const digits = (user.whatsapp || user.telefone || "").replace(/\D/g, "");
      if (digits.length < 10) {
        newErrors.contatoPadrao =
          "Cadastre telefone ou WhatsApp no perfil, ou escolha \"Usar outro contato neste imóvel\".";
      }
    }

    if (
      (variant === "operador_master" || variant === "profissional") &&
      contatoModo === "custom"
    ) {
      if (!contatoNomeOutro.trim()) {
        newErrors.contatoNomeOutro = "Nome do contato é obrigatório";
      }
      const waDigits = contatoWhatsappOutro.replace(/\D/g, "");
      if (waDigits.length < 10) {
        newErrors.contatoWhatsappOutro = "WhatsApp válido é obrigatório (DDD + número).";
      }
      if (contatoEmailOutro.trim()) {
        const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contatoEmailOutro.trim());
        if (!ok) newErrors.contatoEmailOutro = "E-mail inválido.";
      }
    }

    const errorKeys = Object.keys(newErrors);
    setErrors(newErrors);
    return { ok: errorKeys.length === 0, errorKeys };
  };

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, "");
    if (numbers.length <= 2) return numbers;
    if (numbers.length <= 6) return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
    if (numbers.length <= 10) return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 6)}-${numbers.slice(6)}`;
    return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`;
  };

  const handleInputChange = (field: string, value: unknown) => {
    let v = value;
    if (field === "telefone") v = formatPhone(String(value));
    if (field === "preco" || field === "valorDiaria") v = formatCurrencyBrInput(String(value));
    setFormData((prev) => ({ ...prev, [field]: v }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const handleAddVideo = () => {
    const link = videoInput.trim();
    const idOk = extractYouTubeId(link);
    if (!idOk) {
      setVideoError("Informe um link válido do YouTube");
      return;
    }
    videoFieldsRef.current = { stored: link, pending: "" };
    handleInputChange("externalVideoUrl", link);
    setVideoInput("");
    setVideoError("");
  };

  const handleEditVideo = () => {
    const cur = String(formData.externalVideoUrl ?? "").trim();
    videoFieldsRef.current = { stored: "", pending: cur };
    setVideoInput(cur);
    handleInputChange("externalVideoUrl", "");
    setVideoError("");
  };

  const handleRemoveVideo = () => {
    videoFieldsRef.current = { stored: "", pending: "" };
    handleInputChange("externalVideoUrl", "");
    setVideoInput("");
    setVideoError("");
  };

  const toggleCaracteristica = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      caracteristicas: prev.caracteristicas.includes(value)
        ? prev.caracteristicas.filter((item) => item !== value)
        : [...prev.caracteristicas, value],
    }));
  };

  const formatDigitsBrDisplay = (raw: string) => {
    const d = raw.replace(/\D/g, "");
    const rest = d.startsWith("55") ? d.slice(2) : d;
    if (rest.length >= 10) {
      return `(${rest.slice(0, 2)}) ${rest.slice(2, rest.length === 11 ? 7 : 6)}-${rest.slice(-4)}`;
    }
    return raw || "—";
  };

  const compressImageFile = async (file: File): Promise<File> => {
    const compressed = await imageCompression(file, {
      maxSizeMB: 1.8,
      maxWidthOrHeight: 1920,
      useWebWorker: true,
      initialQuality: 0.82,
      fileType: file.type === "image/png" ? "image/webp" : "image/jpeg",
    });
    return compressed;
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget ?? e.target;
    if (!input?.files) return;
    const selected = Array.from(input.files);
    const currentCount = formData.fotos.length + existingImages.length;
    const remaining = Math.max(0, 10 - currentCount);
    if (remaining <= 0) {
      setErrors((prev) => ({ ...prev, fotos: "Você pode adicionar até 10 fotos por imóvel." }));
      setToast({
        type: "error",
        title: "Limite de fotos atingido",
        description: "Você pode adicionar até 10 fotos por imóvel.",
      });
      if (input instanceof HTMLInputElement) {
        input.value = "";
      }
      return;
    }
    if (selected.length > remaining) {
      setErrors((prev) => ({ ...prev, fotos: "Você pode adicionar até 10 fotos por imóvel." }));
      setToast({
        type: "error",
        title: "Limite de fotos",
        description: "Você pode adicionar até 10 fotos por imóvel.",
      });
    }
    const toProcess = selected.slice(0, remaining);
    const compressed: File[] = [];
    for (const file of toProcess) {
      try {
        compressed.push(await compressImageFile(file));
      } catch {
        compressed.push(file);
      }
    }
    setFormData((prev) => ({ ...prev, fotos: [...prev.fotos, ...compressed] }));
    setErrors((prev) => ({ ...prev, fotos: "" }));
    if (input instanceof HTMLInputElement) {
      input.value = "";
    }
  };

  const removePhoto = (index: number) => {
    setFormData(prev => ({ ...prev, fotos: prev.fotos.filter((_, i) => i !== index) }));
  };

  const removeExistingImage = (index: number) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
  };

  const onExistingDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = Number(String(active.id).replace("existing-", ""));
    const newIndex = Number(String(over.id).replace("existing-", ""));
    if (!Number.isInteger(oldIndex) || !Number.isInteger(newIndex)) return;
    setExistingImages((prev) => arrayMove(prev, oldIndex, newIndex));
  };

  const onNewPhotosDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = Number(String(active.id).replace("new-", ""));
    const newIndex = Number(String(over.id).replace("new-", ""));
    if (!Number.isInteger(oldIndex) || !Number.isInteger(newIndex)) return;
    setFormData((prev) => ({ ...prev, fotos: arrayMove(prev.fotos, oldIndex, newIndex) }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isSubmitting) {
      setToast({
        type: "error",
        title: "Publicação em andamento",
        description: "Aguarde a conclusão antes de tentar novamente.",
      });
      setSubmitFeedback({
        type: "loading",
        message: "Publicando imóvel...",
      });
      return;
    }

    if (!user || error || user.role !== expectedRole) {
      setToast({
        type: "error",
        title: "Sessão expirada. Faça login para publicar.",
        description: "Seus dados permanecem salvos em rascunho neste navegador.",
      });
      router.push(paths.loginRedirect);
      return;
    }

    const lim = computePropertyLimitState(user?.limiteImoveis ?? 0, imoveis);
    if (!isEditing && lim.cadastroBloqueado) {
      router.replace("/dashboard/particular/planos");
      return;
    }

    const validation = validateForm();

    if (!validation.ok) {
      setToast({
        type: "error",
        title: "Preencha os campos obrigatórios antes de publicar.",
        description: "Revise os campos destacados e tente novamente.",
      });
      setSubmitFeedback({
        type: "error",
        message: "Preencha os campos obrigatórios antes de publicar.",
      });
      const firstKey = validation.errorKeys[0];
      const scrollId = firstKey ? FIELD_SCROLL_IDS[firstKey] : undefined;
      requestAnimationFrame(() => {
        if (scrollId) {
          document.getElementById(scrollId)?.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
      return;
    }

    setIsSubmitting(true);
    setSubmitFeedback({
      type: "loading",
      message: "Publicando imóvel...",
    });
    try {
      const valor =
        formData.finalidade === "temporada"
          ? parseCurrencyBrToInteger(formData.valorDiaria)
          : parseCurrencyBrToInteger(formData.preco);
      if (!valor || valor <= 0) {
        setToast({
          type: "error",
          title: "Preço inválido",
          description: "Informe um valor numérico maior que zero.",
        });
        setSubmitFeedback({
          type: "error",
          message: "Não foi possível publicar o imóvel. Verifique os campos e tente novamente.",
        });
        return;
      }

      const resolvedVideoUrl = resolveImovelExternalVideoUrlForApi(videoFieldsRef.current);

      const dataPayload = buildImovelJsonDataPayload({
        formData: {
          titulo: formData.titulo,
          tipo: formData.tipo,
          finalidade: formData.finalidade,
          cidade: formData.cidade,
          bairro: formData.bairro,
          descricao: formData.descricao,
          areaUtil: formData.areaUtil,
          quartos: formData.quartos,
          banheiros: formData.banheiros,
          garagem: formData.garagem,
          caracteristicas: formData.caracteristicas,
          telefone: formData.telefone,
          nomeExibicao: formData.nomeExibicao,
        },
        valor,
        externalVideoUrl: resolvedVideoUrl,
        variant,
        contatoModo,
        contatoNomeOutro,
        contatoWhatsappOutro,
        contatoEmailOutro,
        isEditing,
        existingImages,
      });
      const uploadData = new FormData();
      uploadData.append("data", JSON.stringify(dataPayload));
      formData.fotos.forEach((file) => {
        uploadData.append("imagens", file);
      });

      const endpoint =
        isEditing && resolvedEditPropertyId ? `/api/imoveis/${resolvedEditPropertyId}` : "/api/imoveis";
      const method = isEditing ? "PUT" : "POST";
      const res = await apiFetch(endpoint, {
        method,
        body: uploadData,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setInlineSuccess(null);
        setToast({
          type: "error",
          title: "Erro ao publicar imóvel. Tente novamente.",
          description: typeof data.error === "string" ? data.error : "Tente novamente em alguns instantes.",
        });
        setSubmitFeedback({
          type: "error",
          message: "Não foi possível publicar o imóvel. Verifique os campos e tente novamente.",
        });
        return;
      }

      setSuccessPropertyId(String(data.id || resolvedEditPropertyId || ""));
      setSuccessPropertySlug(typeof data.slug === "string" ? data.slug : null);

      if (variant === "particular" && !isEditing) {
        setSubmitFeedback({
          type: "success",
          message: "Imóvel publicado com sucesso. Redirecionando...",
        });
        await new Promise((resolve) => window.setTimeout(resolve, 900));
        router.replace("/dashboard/particular/imoveis?created=true");
        return;
      }

      await loadImoveis();

      if (isEditing) {
        const prop = data.property as
          | {
              imagens?: unknown;
              externalVideoUrl?: unknown;
            }
          | undefined;
        let nextExternalVideo = String(formData.externalVideoUrl ?? "").trim();
        if (prop) {
          if (typeof prop.externalVideoUrl === "string") {
            nextExternalVideo = prop.externalVideoUrl.trim();
          }
          if (Array.isArray(prop.imagens)) {
            setExistingImages(prop.imagens.filter((x): x is string => typeof x === "string"));
          }
        }
        setFormData((prev) => ({
          ...prev,
          externalVideoUrl: nextExternalVideo,
        }));
        setVideoInput("");
        setVideoError("");
      } else {
        setFormData({
          titulo: "",
          tipo: "",
          finalidade: "venda",
          cidade: "",
          bairro: "",
          descricao: "",
          areaUtil: "",
          areaTotal: "",
          quartos: "",
          banheiros: "",
          garagem: "",
          externalVideoUrl: "",
          preco: "",
          valorDiaria: "",
          minimoDiarias: "",
          fotos: [],
          telefone: "",
          nomeExibicao: "",
          caracteristicas: [],
        });
        setVideoInput("");
        setVideoError("");
        setExistingImages([]);
        setContatoModo("padrao");
        setContatoNomeOutro("");
        setContatoWhatsappOutro("");
        setContatoEmailOutro("");
      }

      try {
        if (user?.id) {
          if (isEditing && resolvedEditPropertyId) {
            localStorage.removeItem(`bi013:draft:editar-imovel:${resolvedEditPropertyId}:${user.id}`);
          } else {
            localStorage.removeItem(`bi013:draft:novo-imovel:${user.id}`);
            localStorage.removeItem("draft_imovel");
          }
        }
      } catch {
        /* noop */
      }
      setInlineSuccess({
        title: isEditing ? "Imóvel atualizado com sucesso." : "Imóvel cadastrado com sucesso.",
        description: isEditing ? "Alterações salvas." : "Seu anúncio foi publicado.",
      });
      setSubmitFeedback({
        type: "success",
        message: isEditing
          ? "Imóvel atualizado com sucesso."
          : "Imóvel publicado com sucesso. Redirecionando...",
      });
    } catch (error) {
      console.error(error);
      setInlineSuccess(null);
      setToast({
        type: "error",
        title: "Erro ao publicar imóvel. Tente novamente.",
        description: "Verifique sua conexão e tente novamente.",
      });
      setSubmitFeedback({
        type: "error",
        message: "Não foi possível publicar o imóvel. Verifique os campos e tente novamente.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  /** Sidebar “Cadastrar”: não perguntar por rascunho; URL limpa sem query (mantém histórico coerente). */
  useLayoutEffect(() => {
    if (typeof window === "undefined") return;
    const normalized = (pathname || "").replace(/\/$/, "") || "";
    const expected = CADASTRO_CREATE_PATH_BY_VARIANT[variant];
    const onEditRoute = /\/imoveis\/[^/]+\/editar\/?$/.test(pathname || "");

    if (
      normalized !== expected ||
      isEditing ||
      Boolean(resolvedEditPropertyId) ||
      onEditRoute ||
      !shouldShowForm
    ) {
      return;
    }

    const params = new URLSearchParams(window.location.search);
    if (params.get("from") !== "menu") return;

    pendingDraftClearFromMenuRef.current = true;
    setDraftChecked(true);
    window.history.replaceState({}, document.title, expected);
  }, [pathname, variant, isEditing, resolvedEditPropertyId, shouldShowForm]);

  useEffect(() => {
    if (!user?.id || !pendingDraftClearFromMenuRef.current) return;
    const normalized = (pathname || "").replace(/\/$/, "") || "";
    const expected = CADASTRO_CREATE_PATH_BY_VARIANT[variant];
    if (normalized !== expected) return;

    try {
      localStorage.removeItem(`bi013:draft:novo-imovel:${user.id}`);
      localStorage.removeItem("draft_imovel");
    } catch {
      /* noop */
    }
    pendingDraftClearFromMenuRef.current = false;
  }, [user?.id, pathname, variant]);

  /** Fora da rota “cadastrar novo” ou em edição: bloqueia rascunho de criação (demais telas do dashboard não devem ver popup/autosave). */
  useEffect(() => {
    if (!isCreateDraftRoute || isEditing || Boolean(resolvedEditPropertyId) || !shouldShowForm) {
      setDraftChecked(true);
    }
  }, [isCreateDraftRoute, isEditing, resolvedEditPropertyId, shouldShowForm]);

  /** Restaurar rascunho só na rota de novo cadastro do mesmo perfil (ex.: /dashboard/pro/cadastrar). */
  useEffect(() => {
    if (
      !user?.id ||
      draftChecked ||
      !isCreateDraftRoute ||
      isEditing ||
      Boolean(resolvedEditPropertyId) ||
      !shouldShowForm
    ) {
      return;
    }

    const draftKey = `bi013:draft:novo-imovel:${user.id}`;
    try {
      const raw = localStorage.getItem(draftKey);
      if (!raw) {
        const genericRaw = localStorage.getItem("draft_imovel");
        if (genericRaw) {
          const rest = JSON.parse(genericRaw) as PropertyDraft["formData"];
          setFormData((prev) => ({
            ...prev,
            ...rest,
            nomeExibicao: typeof rest.nomeExibicao === "string" ? rest.nomeExibicao : prev.nomeExibicao,
            externalVideoUrl: typeof rest.externalVideoUrl === "string" ? rest.externalVideoUrl.trim() : "",
            fotos: [],
          }));
        }
        setDraftChecked(true);
        return;
      }
      const parsed = JSON.parse(raw) as PropertyDraft;
      {
        const rest = parsed.formData as PropertyDraft["formData"];
        setFormData((prev) => ({
          ...prev,
          ...rest,
          nomeExibicao: typeof rest.nomeExibicao === "string" ? rest.nomeExibicao : prev.nomeExibicao,
          externalVideoUrl: typeof rest.externalVideoUrl === "string" ? rest.externalVideoUrl.trim() : "",
          fotos: [],
        }));
        setVideoInput("");
        setVideoError("");
        setContatoModo(parsed.contatoModo);
        setContatoNomeOutro(parsed.contatoNomeOutro);
        setContatoWhatsappOutro(parsed.contatoWhatsappOutro);
        setContatoEmailOutro(parsed.contatoEmailOutro);
      }
    } catch {
      /* noop */
    } finally {
      setDraftChecked(true);
    }
  }, [user?.id, draftChecked, isCreateDraftRoute, isEditing, resolvedEditPropertyId, shouldShowForm]);

  /** Autosave do rascunho só na mesma rota de criação + após fluxo de draft estar liberado (draftChecked). */
  useEffect(() => {
    if (
      !user?.id ||
      !draftChecked ||
      isEditing ||
      Boolean(resolvedEditPropertyId) ||
      !isCreateDraftRoute ||
      !shouldShowForm
    ) {
      return;
    }

    const draftKey = `bi013:draft:novo-imovel:${user.id}`;
    const payload: PropertyDraft = {
      formData: {
        titulo: formData.titulo,
        tipo: formData.tipo,
        finalidade: formData.finalidade,
        cidade: formData.cidade,
        bairro: formData.bairro,
        descricao: formData.descricao,
        areaUtil: formData.areaUtil,
        areaTotal: formData.areaTotal,
        quartos: formData.quartos,
        banheiros: formData.banheiros,
        garagem: formData.garagem,
        externalVideoUrl: formData.externalVideoUrl,
        preco: formData.preco,
        valorDiaria: formData.valorDiaria,
        minimoDiarias: formData.minimoDiarias,
        telefone: formData.telefone,
        nomeExibicao: formData.nomeExibicao,
        caracteristicas: formData.caracteristicas,
      },
      contatoModo,
      contatoNomeOutro,
      contatoWhatsappOutro,
      contatoEmailOutro,
    };
    try {
      localStorage.setItem(draftKey, JSON.stringify(payload));
      localStorage.setItem("draft_imovel", JSON.stringify(payload.formData));
    } catch {
      /* noop */
    }
  }, [
    user?.id,
    draftChecked,
    isEditing,
    resolvedEditPropertyId,
    isCreateDraftRoute,
    shouldShowForm,
    formData.titulo,
    formData.tipo,
    formData.finalidade,
    formData.cidade,
    formData.bairro,
    formData.descricao,
    formData.areaUtil,
    formData.areaTotal,
    formData.quartos,
    formData.banheiros,
    formData.garagem,
    formData.externalVideoUrl,
    formData.preco,
    formData.valorDiaria,
    formData.minimoDiarias,
    formData.telefone,
    formData.nomeExibicao,
    formData.caracteristicas,
    contatoModo,
    contatoNomeOutro,
    contatoWhatsappOutro,
    contatoEmailOutro,
  ]);

  if (loading || !user || error || user.role !== expectedRole) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 text-gray-600">
        <Loader2 className="h-8 w-8 animate-spin text-accent-600" />
        <p className="text-sm">Carregando…</p>
      </div>
    );
  }

  if (variant === "profissional" && !user.plano && (user.limiteImoveis ?? 0) <= 0) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 text-gray-600">
        <Loader2 className="h-8 w-8 animate-spin text-accent-600" />
        <p className="text-sm">Redirecionando…</p>
      </div>
    );
  }

  if (shouldWaitParticularLimitCheck) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 text-gray-600">
        <Loader2 className="h-8 w-8 animate-spin text-accent-600" />
        <p className="text-sm">Carregando…</p>
      </div>
    );
  }

  if (isParticularCreateBlockedByLimit && !isCreated) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 text-gray-600">
        <Loader2 className="h-8 w-8 animate-spin text-accent-600" />
        <p className="text-sm">Redirecionando para planos…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral013bg transition-colors duration-500 ease-in-out">
        {/* Formulário */}
        <section
          className={`px-6 md:px-10 lg:px-20 bg-gradient-to-b from-white via-white to-gray-50/30 ${
            isCreated ? "pt-6 pb-10 md:pt-8 md:pb-12" : "py-12 md:py-16"
          }`}
        >
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0, 0, 0.58, 1] }}
            >
              {shouldShowForm ? (
                <PageHeader
                  title={resolvedHeaderTitle}
                  subtitle={resolvedHeaderSubtitle}
                  action={headerAction}
                  className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
                />
              ) : null}
              {shouldShowForm && isLiberado ? (
                <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                  Pagamento confirmado. Você já pode cadastrar seu novo imóvel.
                </div>
              ) : null}

              {shouldShowForm ? (
              <form id="cadastro-imovel-form" onSubmit={handleSubmit} className="space-y-6">
                {/* Título */}
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-2">
                    Título do anúncio *
                  </label>
                  <input
                    id="imovel-field-titulo"
                    type="text"
                    value={formData.titulo}
                    onChange={(e) => handleInputChange("titulo", e.target.value)}
                    className={`w-full px-4 py-3 border rounded-xl bg-white shadow-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all text-gray-900 placeholder-gray-500 ${
                      errors.titulo ? "border-red-300" : "border-gray-300"
                    }`}
                    placeholder="Ex: Casa com 3 quartos, garagem e área de lazer"
                  />
                  {errors.titulo && <p className="mt-1 text-sm text-red-600">{errors.titulo}</p>}
                </div>

                {/* Tipo e Finalidade */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      Tipo *
                    </label>
                    <select
                      id="imovel-field-tipo"
                      value={formData.tipo}
                      onChange={(e) => handleInputChange("tipo", e.target.value)}
                      className={`w-full px-4 py-3 border rounded-xl bg-white shadow-sm focus:ring-2 focus:ring-primary-500 ${
                        errors.tipo ? "border-red-300" : "border-gray-300"
                      }`}
                    >
                      <option value="">Selecione...</option>
                      {tiposImovel.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                    {errors.tipo && <p className="mt-1 text-sm text-red-600">{errors.tipo}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      Finalidade *
                    </label>
                    <select
                      value={formData.finalidade}
                      onChange={(e) => handleInputChange("finalidade", e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white shadow-sm focus:ring-2 focus:ring-primary-500"
                    >
                      <option value="venda">Venda</option>
                      <option value="aluguel">Aluguel</option>
                      <option value="temporada">Temporada</option>
                    </select>
                  </div>
                </div>

                {/* Cidade e Bairro */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      Cidade *
                    </label>
                    <select
                      id="imovel-field-cidade"
                      value={formData.cidade}
                      onChange={(e) => handleInputChange("cidade", e.target.value)}
                      className={`w-full px-4 py-3 border rounded-xl bg-white shadow-sm focus:ring-2 focus:ring-primary-500 ${
                        errors.cidade ? "border-red-300" : "border-gray-300"
                      }`}
                    >
                      <option value="">Selecione...</option>
                      {cidades013.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    {errors.cidade && <p className="mt-1 text-sm text-red-600">{errors.cidade}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      Bairro
                    </label>
                    <input
                      type="text"
                      value={formData.bairro}
                      onChange={(e) => handleInputChange("bairro", e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white shadow-sm focus:ring-2 focus:ring-primary-500"
                      placeholder="Ex: Centro, Ponta da Praia..."
                    />
                  </div>
                </div>

                {/* Preço / Valor da Diária */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      {formData.finalidade === "temporada" ? "Valor da diária (R$) *" : "Preço (R$) *"}
                    </label>
                    <div className="relative">
                      <DollarSign className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        id="imovel-field-preco"
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        value={formData.finalidade === "temporada" ? formData.valorDiaria : formData.preco}
                        onChange={(e) =>
                          handleInputChange(
                            formData.finalidade === "temporada" ? "valorDiaria" : "preco",
                            e.target.value
                          )
                        }
                        className={`w-full pl-12 pr-4 py-3 border rounded-xl bg-white shadow-sm focus:ring-2 focus:ring-primary-500 ${
                          errors.preco ? "border-red-300" : "border-gray-300"
                        }`}
                        placeholder="Ex: 350.000"
                      />
                    </div>
                    {errors.preco && <p className="mt-1 text-sm text-red-600">{errors.preco}</p>}
                  </div>
                  {formData.finalidade === "temporada" && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-800 mb-2">
                        Mínimo de diárias
                      </label>
                      <input
                        type="number"
                        value={formData.minimoDiarias}
                        onChange={(e) => handleInputChange("minimoDiarias", e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white shadow-sm focus:ring-2 focus:ring-primary-500"
                        placeholder="Ex: 3"
                        min="1"
                      />
                    </div>
                  )}
                </div>

                {/* Descrição */}
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-2">
                    Descrição detalhada *
                  </label>
                  <textarea
                    id="imovel-field-descricao"
                    value={formData.descricao}
                    onChange={(e) => handleInputChange("descricao", e.target.value)}
                    rows={5}
                    className={`w-full px-4 py-3 border rounded-xl bg-white shadow-sm focus:ring-2 focus:ring-primary-500 resize-none ${
                      errors.descricao ? "border-red-300" : "border-gray-300"
                    }`}
                    placeholder="Descreva o imóvel, características, localização, etc..."
                  />
                  {errors.descricao && <p className="mt-1 text-sm text-red-600">{errors.descricao}</p>}
                </div>

                {/* Áreas */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      Área útil (m²)
                    </label>
                    <input
                      type="number"
                      value={formData.areaUtil}
                      onChange={(e) => handleInputChange("areaUtil", e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white shadow-sm focus:ring-2 focus:ring-primary-500"
                      placeholder="Ex: 120"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      Área total (m²)
                    </label>
                    <input
                      type="number"
                      value={formData.areaTotal}
                      onChange={(e) => handleInputChange("areaTotal", e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white shadow-sm focus:ring-2 focus:ring-primary-500"
                      placeholder="Ex: 200"
                    />
                  </div>
                </div>

                {/* Quartos, Banheiros, Garagem */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      Quartos
                    </label>
                    <div className="relative">
                      <Bed className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="number"
                        value={formData.quartos}
                        onChange={(e) => handleInputChange("quartos", e.target.value)}
                        className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl bg-white shadow-sm focus:ring-2 focus:ring-primary-500"
                        placeholder="0"
                        min="0"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      Banheiros
                    </label>
                    <div className="relative">
                      <Bath className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="number"
                        value={formData.banheiros}
                        onChange={(e) => handleInputChange("banheiros", e.target.value)}
                        className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl bg-white shadow-sm focus:ring-2 focus:ring-primary-500"
                        placeholder="0"
                        min="0"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      Garagem
                    </label>
                    <div className="relative">
                      <Car className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="number"
                        value={formData.garagem}
                        onChange={(e) => handleInputChange("garagem", e.target.value)}
                        className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl bg-white shadow-sm focus:ring-2 focus:ring-primary-500"
                        placeholder="0"
                        min="0"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-800">
                    Características do imóvel
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {CARACTERISTICAS_OPCOES.map((item) => {
                      const active = formData.caracteristicas.includes(item.value);
                      return (
                        <button
                          key={item.value}
                          type="button"
                          onClick={() => toggleCaracteristica(item.value)}
                          className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                            active
                              ? "border-[#D8B34A] bg-[#E8C96A]/35 text-gray-900"
                              : "border-gray-300 bg-white text-gray-700 hover:border-[#D8B34A]/60 hover:bg-[#E8C96A]/10"
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Fotos */}
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-2">
                    Fotos do imóvel
                  </label>
                  <p className="mb-2 text-xs text-gray-500">
                    Até 10 imagens. Upload em arquivo (sem base64), salvo em <code>/uploads/imoveis/...</code>.
                  </p>
                  <p className="mb-3 text-xs text-gray-500">
                    Arraste as fotos para definir a ordem da galeria. A primeira imagem será a capa do anúncio.
                  </p>
                  <div
                    id="imovel-field-fotos"
                    className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-primary-400 transition-colors"
                  >
                    <input
                      type="file"
                      id="fotos"
                      multiple
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <label htmlFor="fotos" className="cursor-pointer">
                      <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">Clique para adicionar fotos</p>
                    </label>
                  </div>
                  {existingImages.length > 0 && (
                    <div className="mt-4">
                      <p className="mb-2 text-sm font-medium text-gray-700">Imagens atuais</p>
                      <DndContext sensors={dndSensors} collisionDetection={closestCenter} onDragEnd={onExistingDragEnd}>
                        <SortableContext
                          items={existingImages.map((_, i) => `existing-${i}`)}
                          strategy={rectSortingStrategy}
                        >
                          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                            {existingImages.map((src, i) => (
                              <SortableThumb
                                key={`existing-${src}-${i}`}
                                id={`existing-${i}`}
                                src={src}
                                alt={`Atual ${i + 1}`}
                                isCover={i === 0}
                                onRemove={() => removeExistingImage(i)}
                              />
                            ))}
                          </div>
                        </SortableContext>
                      </DndContext>
                    </div>
                  )}
                  {formData.fotos.length > 0 && (
                    <div className="mt-4">
                      <p className="mb-2 text-sm font-medium text-gray-700">Novas imagens</p>
                      <DndContext sensors={dndSensors} collisionDetection={closestCenter} onDragEnd={onNewPhotosDragEnd}>
                        <SortableContext
                          items={formData.fotos.map((_, i) => `new-${i}`)}
                          strategy={rectSortingStrategy}
                        >
                          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                            {formData.fotos.map((foto, i) => (
                              <SortableThumb
                                key={`new-${foto.name}-${foto.lastModified}-${i}`}
                                id={`new-${i}`}
                                src={URL.createObjectURL(foto)}
                                alt={`Preview ${i + 1}`}
                                isCover={existingImages.length === 0 && i === 0}
                                onRemove={() => removePhoto(i)}
                              />
                            ))}
                          </div>
                        </SortableContext>
                      </DndContext>
                    </div>
                  )}
                  {errors.fotos && <p className="mt-1 text-sm text-red-600">{errors.fotos}</p>}
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                  <label className="mb-3 block text-sm font-semibold text-gray-800">
                    Vídeo do imóvel (YouTube) — opcional
                  </label>
                  {!hasExternalVideo ? (
                    <div>
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch sm:gap-2">
                        <div className="relative min-h-[44px] min-w-0 flex-1">
                          <Video
                            className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
                            aria-hidden
                          />
                          <input
                            type="url"
                            value={videoInput}
                            onChange={(e) => {
                              const v = e.target.value;
                              videoFieldsRef.current = { ...videoFieldsRef.current, pending: v };
                              setVideoInput(v);
                              setVideoError("");
                            }}
                            className="h-[44px] w-full rounded-lg border border-gray-300 bg-white pl-10 pr-3 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                            placeholder="https://www.youtube.com/watch?v=..."
                            autoComplete="off"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={handleAddVideo}
                          disabled={!videoInput.trim()}
                          className="cadastro-video-insert-btn h-[44px] shrink-0 rounded-lg border border-primary-900/15 bg-primary px-4 text-sm font-medium text-white shadow-sm transition hover:border-primary-900/25 hover:bg-primary-700 hover:shadow-md active:bg-primary-800 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-primary-900/15 disabled:hover:bg-primary disabled:hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 sm:min-w-[8.5rem]"
                        >
                          Inserir vídeo
                        </button>
                      </div>
                      <p className="mt-2 text-xs text-gray-500">
                        Cole o link do YouTube para adicionar ao anúncio
                      </p>
                      {videoError ? (
                        <p className="mt-2 text-sm text-red-600" role="alert">
                          {videoError}
                        </p>
                      ) : null}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                      <div className="flex gap-3">
                        <span className="text-lg leading-none text-gray-700" aria-hidden>
                          ▶
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-gray-900">Vídeo adicionado</p>
                          <p className="mt-1 break-all text-xs text-gray-600">
                            {String(formData.externalVideoUrl ?? "").trim()}
                          </p>
                        </div>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={handleEditVideo}
                          className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-800 hover:bg-gray-50"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={handleRemoveVideo}
                          className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50"
                        >
                          Remover
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {variant === "particular" && (
                  <div id="imovel-field-nome-exibicao">
                    <label className="block text-sm font-semibold text-gray-800 mb-2" htmlFor="imovel-input-nome-exibicao">
                      Nome para exibição
                    </label>
                    <input
                      id="imovel-input-nome-exibicao"
                      type="text"
                      name="nomeExibicao"
                      value={formData.nomeExibicao}
                      onChange={(e) => handleInputChange("nomeExibicao", e.target.value)}
                      placeholder="Ex: Evandro, Atendimento Imóveis, João Corretor"
                      maxLength={60}
                      className={`w-full px-4 py-3 border rounded-xl bg-white shadow-sm focus:ring-2 focus:ring-primary-500 ${
                        errors.nomeExibicao ? "border-red-300" : "border-gray-300"
                      }`}
                    />
                    {errors.nomeExibicao ? (
                      <p className="mt-1 text-sm text-red-600" role="alert">
                        {errors.nomeExibicao}
                      </p>
                    ) : (
                      <p className="mt-1 text-xs text-gray-500">
                        Como o anunciante aparece na página pública do imóvel.
                      </p>
                    )}
                  </div>
                )}

                {/* Telefone — particular (inalterado) */}
                {variant === "particular" && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      Telefone / WhatsApp *
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        id="imovel-field-telefone"
                        type="text"
                        value={formData.telefone}
                        onChange={(e) => handleInputChange("telefone", e.target.value)}
                        className={`w-full pl-12 pr-4 py-3 border rounded-xl bg-white shadow-sm focus:ring-2 focus:ring-primary-500 ${
                          errors.telefone ? "border-red-300" : "border-gray-300"
                        }`}
                        placeholder="(13) 98765-4321"
                        maxLength={15}
                      />
                    </div>
                    {errors.telefone && <p className="mt-1 text-sm text-red-600">{errors.telefone}</p>}
                  </div>
                )}

                {/* Contato do anúncio — profissional e operador_master */}
                {(variant === "profissional" || variant === "operador_master") && user && (
                  <div id="imovel-field-contato-padrao" className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <p className="text-sm font-semibold text-gray-900">Contato do anúncio</p>
                    <p className="mt-1 text-xs text-gray-600">
                      Define qual nome e WhatsApp aparecem na vitrine e no botão de conversa.
                    </p>

                    <div className="mt-4 space-y-3">
                      <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-transparent p-2 hover:bg-gray-50">
                        <input
                          type="radio"
                          name="contatoModo"
                          className="mt-1"
                          checked={contatoModo === "padrao"}
                          onChange={() => {
                            setContatoModo("padrao");
                            setErrors((e) => ({ ...e, contatoPadrao: "", contatoNomeOutro: "", contatoWhatsappOutro: "" }));
                          }}
                        />
                        <span>
                          <span className="font-medium text-gray-900">Usar meu contato padrão</span>
                          <span className="mt-1 block text-sm text-gray-600">
                            {user.nome}
                            <br />
                            WhatsApp:{" "}
                            <span className="font-mono text-gray-800">
                              {variant === "operador_master"
                                ? formatDigitsBrDisplay(user.whatsapp || user.telefone || "5513982259477")
                                : formatDigitsBrDisplay(user.whatsapp || user.telefone)}
                            </span>
                          </span>
                        </span>
                      </label>

                      <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-transparent p-2 hover:bg-gray-50">
                        <input
                          type="radio"
                          name="contatoModo"
                          className="mt-1"
                          checked={contatoModo === "custom"}
                          onChange={() => setContatoModo("custom")}
                        />
                        <span className="font-medium text-gray-900">Usar outro contato neste imóvel</span>
                      </label>
                    </div>

                    {errors.contatoPadrao && (
                      <p className="mt-2 text-sm text-red-600">{errors.contatoPadrao}</p>
                    )}

                    {contatoModo === "custom" && (
                      <div className="mt-4 space-y-4 border-t border-gray-100 pt-4">
                        <div>
                          <label className="block text-sm font-semibold text-gray-800 mb-2">
                            Nome do contato *
                          </label>
                          <input
                            id="imovel-field-contato-nome-outro"
                            type="text"
                            value={contatoNomeOutro}
                            onChange={(e) => {
                              setContatoNomeOutro(e.target.value);
                              if (errors.contatoNomeOutro) setErrors((er) => ({ ...er, contatoNomeOutro: "" }));
                            }}
                            className={`w-full rounded-xl border bg-white px-4 py-3 shadow-sm focus:ring-2 focus:ring-primary-500 ${
                              errors.contatoNomeOutro ? "border-red-300" : "border-gray-300"
                            }`}
                            placeholder="Nome exibido no anúncio"
                          />
                          {errors.contatoNomeOutro && (
                            <p className="mt-1 text-sm text-red-600">{errors.contatoNomeOutro}</p>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-800 mb-2">
                            WhatsApp do contato *
                          </label>
                          <div className="relative">
                            <Phone className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 transform text-gray-400" />
                            <input
                              id="imovel-field-contato-whatsapp-outro"
                              type="text"
                              value={contatoWhatsappOutro}
                              onChange={(e) => {
                                setContatoWhatsappOutro(formatPhone(e.target.value));
                                if (errors.contatoWhatsappOutro) setErrors((er) => ({ ...er, contatoWhatsappOutro: "" }));
                              }}
                              className={`w-full rounded-xl border bg-white py-3 pl-12 pr-4 shadow-sm focus:ring-2 focus:ring-primary-500 ${
                                errors.contatoWhatsappOutro ? "border-red-300" : "border-gray-300"
                              }`}
                              placeholder="(13) 98765-4321"
                              maxLength={15}
                            />
                          </div>
                          {errors.contatoWhatsappOutro && (
                            <p className="mt-1 text-sm text-red-600">{errors.contatoWhatsappOutro}</p>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-800 mb-2">
                            E-mail (opcional)
                          </label>
                          <input
                            id="imovel-field-contato-email-outro"
                            type="email"
                            value={contatoEmailOutro}
                            onChange={(e) => {
                              setContatoEmailOutro(e.target.value);
                              if (errors.contatoEmailOutro) setErrors((er) => ({ ...er, contatoEmailOutro: "" }));
                            }}
                            className={`w-full rounded-xl border bg-white px-4 py-3 shadow-sm focus:ring-2 focus:ring-primary-500 ${
                              errors.contatoEmailOutro ? "border-red-300" : "border-gray-300"
                            }`}
                            placeholder="contato@exemplo.com"
                          />
                          {errors.contatoEmailOutro && (
                            <p className="mt-1 text-sm text-red-600">{errors.contatoEmailOutro}</p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Botão Submit */}
                <div className="pt-6 pb-4 text-center">
                  {submitFeedback.type ? (
                    <div
                      className={`mx-auto mb-4 max-w-xl rounded-xl border px-4 py-3 text-sm ${
                        submitFeedback.type === "loading"
                          ? "border-blue-200 bg-blue-50 text-blue-700"
                          : submitFeedback.type === "success"
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-red-200 bg-red-50 text-red-700"
                      }`}
                      role="status"
                      aria-live="polite"
                    >
                      {submitFeedback.message}
                    </div>
                  ) : null}
                  {inlineSuccess && (
                    <div className="mb-4 rounded-xl border border-green-200 bg-green-50/90 p-4 text-left shadow-sm">
                      <p className="font-semibold text-green-800">✅ {inlineSuccess.title}</p>
                      {inlineSuccess.description ? (
                        <p className="mt-1 text-sm text-green-700">{inlineSuccess.description}</p>
                      ) : null}
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Link
                          href={
                            successPropertySlug
                              ? `/imoveis/${successPropertySlug}`
                              : successPropertyId
                                ? `/imoveis/${successPropertyId}`
                                : "/imoveis"
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg bg-primary-700 px-3 py-2 text-sm font-semibold text-white hover:bg-primary-800"
                        >
                          Ver anúncio
                        </Link>
                        <Link
                          href={paths.imoveis}
                          className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-50"
                        >
                          Meus imóveis
                        </Link>
                      </div>
                    </div>
                  )}
                  <div>
                    <button
                      type="submit"
                      form="cadastro-imovel-form"
                      disabled={isSubmitting}
                      className="px-10 py-4 bg-accent-500 text-white font-semibold rounded-lg hover:bg-accent-600 transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-accent-500/50 disabled:opacity-50 disabled:cursor-not-allowed text-base"
                    >
                      {isSubmitting ? (isEditing ? "Salvando..." : "Publicando...") : isEditing ? "Salvar alterações" : "Publicar agora"}
                    </button>
                  </div>
                </div>
              </form>
              ) : null}
            </motion.div>
          </div>
        </section>


        {/* Toast de feedback */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
            >
              <div
                className={`fixed right-4 top-4 z-[80] w-[min(92vw,430px)] rounded-xl border bg-white p-4 shadow-2xl ${
                  toast.type === "success" ? "border-green-200" : "border-red-200"
                }`}
                role="status"
                aria-live="polite"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                      toast.type === "success" ? "bg-green-100" : "bg-red-100"
                    }`}
                  >
                    <CheckCircle
                      className={`h-5 w-5 ${toast.type === "success" ? "text-green-600" : "text-red-600"}`}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-gray-900">{toast.title}</h3>
                    {toast.description ? <p className="text-sm text-gray-600">{toast.description}</p> : null}
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setToast(null)}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                  >
                    Fechar
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

    </div>
  );
}

