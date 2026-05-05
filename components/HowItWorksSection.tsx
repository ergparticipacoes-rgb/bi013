import { Search, Building2, Handshake } from "lucide-react";



const steps = [

  {

    icon: Search,

    title: "Encontre",

    desc: "Use nossa busca inteligente e descubra imóveis que combinam com você.",

  },

  {

    icon: Building2,

    title: "Compare",

    desc: "Avalie detalhes, localizações e condições exclusivas em poucos cliques.",

  },

  {

    icon: Handshake,

    title: "Negocie",

    desc: "Entre em contato direto e finalize seu negócio com total segurança.",

  },

];



export default function HowItWorksSection() {

  return (

    <section className="py-24 bg-white text-center">

      <div className="container mx-auto px-4">

        <h2 className="text-3xl font-semibold text-primary-700 mb-14">

          Como funciona

        </h2>

        <div className="grid gap-10 md:grid-cols-3">

          {steps.map(({ icon: Icon, title, desc }) => (

            <div

              key={title}

              className="flex flex-col items-center text-center bg-neutral013bg p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow"

            >

              <div className="w-14 h-14 flex items-center justify-center rounded-full bg-primary-100 text-primary-600 mb-4">

                <Icon className="w-7 h-7" />

              </div>

              <h3 className="text-xl font-semibold text-primary-800 mb-2">

                {title}

              </h3>

              <p className="text-gray-600">{desc}</p>

            </div>

          ))}

        </div>

      </div>

    </section>

  );

}
