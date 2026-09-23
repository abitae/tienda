<?php

namespace App\Support;

class StorefrontTemplateCatalog
{
    public const DEFAULT = 'megastore';

    /**
     * @return list<array{key: string, name: string, description: string, use_case: string}>
     */
    public static function all(): array
    {
        return [
            [
                'key' => 'megastore',
                'name' => 'Megastore',
                'description' => 'Retail comercial con topbar, buscador amplio, categorias laterales y home de conversion.',
                'use_case' => 'Tiendas multi-categoria y electrodomesticos',
            ],
            [
                'key' => 'atelier',
                'name' => 'Atelier',
                'description' => 'Lookbook editorial con tipografia expresiva, galeria grande y navegacion centrada.',
                'use_case' => 'Moda, belleza y colecciones de temporada',
            ],
            [
                'key' => 'mercado',
                'name' => 'Mercado',
                'description' => 'Catalogo denso estilo marketplace con barra de busqueda dominante y filtros permanentes.',
                'use_case' => 'Marketplaces, ferias y alto volumen de SKUs',
            ],
            [
                'key' => 'nordic',
                'name' => 'Nordic',
                'description' => 'Minimalismo escandinavo: mucho aire, tipografia limpia y grillas calmadas.',
                'use_case' => 'Hogar, diseno y lifestyle',
            ],
            [
                'key' => 'noir',
                'name' => 'Noir',
                'description' => 'Lujo oscuro con acentos metalicos, hero cinematografico y ficha premium.',
                'use_case' => 'Joyeria, moda premium y fragancias',
            ],
            [
                'key' => 'bazaar',
                'name' => 'Bazaar',
                'description' => 'Retail vibrante con franjas de ofertas, categorias visuales y cards de precio fuertes.',
                'use_case' => 'Ofertas, retail popular y campanas flash',
            ],
            [
                'key' => 'studio',
                'name' => 'Studio',
                'description' => 'Tienda creativa con mosaicos, tipografia display y bloques de marca.',
                'use_case' => 'Arte, diseno, papeleria y marcas indie',
            ],
            [
                'key' => 'fresh',
                'name' => 'Fresh',
                'description' => 'Pasillos frescos, cards redondas y navegacion por categorias alimentarias.',
                'use_case' => 'Organico, gourmet y supermercado',
            ],
            [
                'key' => 'pulse',
                'name' => 'Pulse',
                'description' => 'Tech store con header glass, specs destacadas y grilla de productos densa.',
                'use_case' => 'Electronica, gaming y gadgets',
            ],
            [
                'key' => 'heritage',
                'name' => 'Heritage',
                'description' => 'Boutique artesanal con marqueteria tipografica, historias de marca y vitrina cuidada.',
                'use_case' => 'Artesania, cafe, vinos y productos locales',
            ],
        ];
    }

    /**
     * @return list<string>
     */
    public static function keys(): array
    {
        return array_column(self::all(), 'key');
    }

    public static function normalize(?string $key): string
    {
        $key = is_string($key) ? trim($key) : '';

        return in_array($key, self::keys(), true) ? $key : self::DEFAULT;
    }
}
