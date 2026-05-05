"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const faqs = [
	{
		pergunta: "O que é a Busca Imóveis 013?",
		resposta:
			"A Busca Imóveis 013 é o portal premium da Baixada Santista que conecta pessoas, corretores e construtoras. Combinamos tecnologia, confiança e inteligência para facilitar sua jornada de compra, venda ou locação de imóveis.",
	},
	{
		pergunta: "Como anunciar meu imóvel gratuitamente?",
		resposta:
			"Acesse \"Anunciar Agora\", escolha Sou Particular e cadastre seu imóvel em poucos minutos. O anúncio é publicado rapidamente e pode alcançar ainda mais pessoas com opções de visibilidade ampliada.",
	},
	{
		pergunta: "Quais são os planos e como escolher o ideal?",
		resposta:
			"Oferecemos três opções — Start, Pro e Elite — para atender diferentes perfis e objetivos. Cada plano amplia alcance e resultados. Os valores e contratação ficam disponíveis no painel do profissional, após cadastro.",
	},
	{
		pergunta: "Sou corretor ou imobiliária — vale a pena?",
		resposta:
			"Sim! A Busca Imóveis 013 gera leads reais, oferece relatórios de desempenho e reforça sua presença profissional na região 013. É a plataforma certa para quem busca mais vendas e reconhecimento.",
	},
	{
		pergunta: "Como funciona o destaque premium?",
		resposta:
			"O destaque faz seu imóvel aparecer nas primeiras posições e com identificação visual especial, aumentando visualizações e contatos de forma comprovada.",
	},
	{
		pergunta: "A Busca Imóveis 013 é segura?",
		resposta:
			"Sim. Toda a infraestrutura é protegida por tecnologia em nuvem de alto nível (MongoDB Atlas + Vercel Edge), com validação de perfis e monitoramento antifraude. Segurança, privacidade e transparência são compromissos permanentes da Busca Imóveis 013.",
	},
	{
		pergunta: "Posso anunciar imóveis em várias cidades?",
		resposta:
			"Sim! A Busca Imóveis 013 atende todas as cidades do DDD 013, incluindo Santos, Guarujá, Praia Grande, São Vicente e outras do Litoral Sul-SP.",
	},
	{
		pergunta: "Por que escolher a Busca Imóveis 013?",
		resposta:
			"Porque é local, moderna e confiável. Na Busca Imóveis 013, você encontra tecnologia, atendimento humano e resultados reais — tudo em um só lugar.",
	},
];

export default function FAQ013() {
	const [ativa, setAtiva] = useState<number | null>(null);
	const [showAll, setShowAll] = useState(false);
	const [isMobile, setIsMobile] = useState(false);
	const [mounted, setMounted] = useState(false);

	useEffect(() => {
		setMounted(true);
		const onResize = () => setIsMobile(window.innerWidth < 768);
		onResize();
		window.addEventListener("resize", onResize);
		return () => window.removeEventListener("resize", onResize);
	}, []);

	// Evitar diferença entre servidor e cliente na primeira renderização
	const visibleFaqs = !mounted || !isMobile || showAll ? faqs : faqs.slice(0, 5);

	return (
		<section className="w-full bg-gradient-to-b from-blue-50 to-blue-100/50 py-20 md:py-28 px-6 md:px-10 lg:px-20 transition-colors duration-500 ease-in-out" aria-labelledby="faq-titulo">
			<div className="max-w-3xl mx-auto">
				<div className="text-center mb-12">
					<h2 id="faq-titulo" className="text-4xl font-bold text-center mb-4 text-gray-900">
						Tire suas dúvidas
					</h2>
					<p className="text-lg text-gray-700 text-center max-w-2xl mx-auto mb-12">
						Principais perguntas sobre como anunciar, encontrar e aproveitar o melhor da região 013
					</p>
				</div>

				<div className="grid grid-cols-1 gap-4">
					{visibleFaqs.map((faq, index) => {
						const originalIndex = faqs.indexOf(faq);
						const isActive = ativa === originalIndex;
						return (
							<div key={originalIndex} className="border border-gray-200/60 rounded-lg overflow-hidden bg-white shadow-md hover:shadow-lg transition-shadow duration-300">
								<button
									aria-expanded={isActive}
									onClick={() => setAtiva(isActive ? null : originalIndex)}
									className={`w-full flex items-center justify-between px-5 py-4 text-left transition-colors duration-300 ease-out ${
										isActive 
											? 'bg-neutral013soft hover:bg-neutral013soft' 
											: 'bg-white hover:bg-neutral013soft'
									}`}
								>
									<span className={`flex-1 font-semibold text-gray-900 transition-colors duration-300 ease-out ${isActive ? 'text-accent-600' : 'hover:text-accent-600'}`}>
										{faq.pergunta.replace(/\.$/, "")}
									</span>
									<ChevronDown className={`transform transition-all duration-[400ms] ease-out ml-3 flex-shrink-0 w-5 h-5 ${isActive ? 'rotate-180 text-accent-600' : 'rotate-0 text-gray-600'}`} />
								</button>

								<AnimatePresence>
									{isActive && (
										<motion.div
											initial={{ height: 0, opacity: 0 }}
											animate={{ height: 'auto', opacity: 1 }}
											exit={{ height: 0, opacity: 0 }}
											transition={{ 
												duration: 0.4, 
												ease: [0.4, 0, 0.2, 1],
												opacity: { duration: 0.3 }
											}}
											className="overflow-hidden"
										>
											<div className="px-5 pb-4 bg-neutral013soft">
												<div className="text-gray-700 leading-relaxed">{faq.resposta}</div>
											</div>
										</motion.div>
									)}
								</AnimatePresence>
							</div>
						);
					})}

					{isMobile && (
						<div className="pt-2 text-center">
							<button
								onClick={() => setShowAll(!showAll)}
								className="text-sm text-gray-700 hover:text-accent-600 underline transition-colors"
								aria-label="Ver mais perguntas frequentes"
							>
								{showAll ? 'Mostrar menos' : 'Ver mais perguntas'}
							</button>
						</div>
					)}
	                </div>
	            </div>
	        </section>
	    );
	}
