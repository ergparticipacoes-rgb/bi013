import PropertyCard, { Property } from "./PropertyCard";



const properties: Property[] = [

  {

    id: 1,

    title: "Apartamento Vista Mar",

    city: "Santos",

    price: "R$ 850.000",

    image: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=800&q=80",

  },

  {

    id: 2,

    title: "Casa Alto Padrão",

    city: "Guarujá",

    price: "R$ 1.250.000",

    image: "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800&q=80",

  },

  {

    id: 3,

    title: "Cobertura Luxuosa",

    city: "Praia Grande",

    price: "R$ 2.100.000",

    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80",

  },

  {

    id: 4,

    title: "Apartamento Moderno",

    city: "São Vicente",

    price: "R$ 680.000",

    image: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800&q=80",

  },

];



export default function PropertyGrid() {

  return (

    <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">

      {properties.map((p) => (

        <PropertyCard key={p.id} property={p} />

      ))}

    </div>

  );

}
