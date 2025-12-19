export interface Product {
    id: string;
    name: string;
    category: string;
    price: number;
    originalPrice: number;
    image: string;
    unit: string;
}

export const products: Product[] = [
    // Sound Crackers
    {
        id: "sc-1",
        name: "2.75\" Kuruvi",
        category: "Sound Crackers",
        price: 30,
        originalPrice: 60,
        image: "./images/sound_crackers.png",
        unit: "1 Pkt",
    },
    {
        id: "sc-2",
        name: "3.5\" Lakshmi",
        category: "Sound Crackers",
        price: 45,
        originalPrice: 90,
        image: "./images/sound_crackers.png",
        unit: "1 Pkt",
    },
    {
        id: "sc-3",
        name: "4\" Gold Lakshmi",
        category: "Sound Crackers",
        price: 80,
        originalPrice: 160,
        image: "./images/sound_crackers.png",
        unit: "1 Pkt",
    },

    // Sparklers
    {
        id: "sp-1",
        name: "7cm Electric Sparklers",
        category: "Sparklers",
        price: 25,
        originalPrice: 50,
        image: "./images/sparklers.png",
        unit: "1 Box",
    },
    {
        id: "sp-2",
        name: "10cm Colour Sparklers",
        category: "Sparklers",
        price: 40,
        originalPrice: 80,
        image: "./images/sparklers.png",
        unit: "1 Box",
    },
    {
        id: "sp-3",
        name: "15cm Green Sparklers",
        category: "Sparklers",
        price: 90,
        originalPrice: 180,
        image: "./images/sparklers.png",
        unit: "1 Box",
    },

    // Flower Pots
    {
        id: "fp-1",
        name: "Flower Pot Small",
        category: "Flower Pots",
        price: 150,
        originalPrice: 300,
        image: "./images/flower_pots.png",
        unit: "1 Box",
    },
    {
        id: "fp-2",
        name: "Flower Pot Big",
        category: "Flower Pots",
        price: 250,
        originalPrice: 500,
        image: "./images/flower_pots.png",
        unit: "1 Box",
    },

    // Ground Chakkars
    {
        id: "gc-1",
        name: "Ground Chakkar Big",
        category: "Ground Chakkars",
        price: 180,
        originalPrice: 360,
        image: "./images/sound_crackers.png",
        unit: "1 Box",
    },
    {
        id: "gc-2",
        name: "Spinner Special",
        category: "Ground Chakkars",
        price: 220,
        originalPrice: 440,
        image: "./images/sound_crackers.png",
        unit: "1 Box",
    },

    // Rockets
    {
        id: "rk-1",
        name: "Rocket Bomb",
        category: "Rockets",
        price: 120,
        originalPrice: 240,
        image: "./images/rockets.png",
        unit: "1 Box",
    },
];

export const categories = [...new Set(products.map(p => p.category))];
