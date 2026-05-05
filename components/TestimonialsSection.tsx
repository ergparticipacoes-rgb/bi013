"use client";

import { motion } from "framer-motion";



const testimonials = [

  {

    name: "Carla Menezes",

    text: "Encontrei meu apartamento dos sonhos em menos de uma semana. Plataforma intuitiva e suporte excelente!",

  },

  {

    name: "Rafael Oliveira",

    text: "Simples, rápido e com ótimos filtros. A busca com IA foi um diferencial absurdo.",

  },

  {

    name: "Juliana Prado",

    text: "Consegui anunciar meu imóvel e vender em poucos dias. A experiência é realmente premium.",

  },

];



export default function TestimonialsSection() {

  return (

    <section className="py-20 bg-neutral013bg overflow-hidden">

      <div className="container mx-auto px-4 text-center max-w-5xl">

        <motion.h2

          initial={{ opacity: 0, y: 40 }}

          whileInView={{ opacity: 1, y: 0 }}

          transition={{ 
            duration: 0.8, 
            ease: [0.25, 0.1, 0.25, 1],
          }}

          viewport={{ once: true, amount: 0.2 }}

          className="text-3xl font-semibold mb-12 text-primary-700"
          style={{ willChange: 'transform, opacity' }}

        >

          O que dizem nossos clientes

        </motion.h2>

        <div className="grid md:grid-cols-3 gap-8">

          {testimonials.map((t, i) => (

            <motion.div

              key={t.name}

              initial={{ opacity: 0, scale: 0.98 }}

              whileInView={{ opacity: 1, scale: 1 }}

              transition={{ 
                delay: i * 0.1, 
                duration: 0.6, 
                ease: [0.25, 0.1, 0.25, 1],
              }}

              viewport={{ once: true, amount: 0.2 }}

              className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow"
              style={{ willChange: 'transform, opacity' }}

            >

              <p className="text-gray-700 italic mb-4">"{t.text}"</p>

              <p className="font-semibold text-primary-700">— {t.name}</p>

            </motion.div>

          ))}

        </div>

      </div>

    </section>

  );

}
