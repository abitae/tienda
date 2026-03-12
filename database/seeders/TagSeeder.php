<?php

namespace Database\Seeders;

use App\Models\Company;
use App\Models\Tag;
use Illuminate\Database\Seeder;

class TagSeeder extends Seeder
{
    public function run(): void
    {
        $company = Company::where('tax_id', '20100000001')->first();
        if (! $company) {
            return;
        }

        $tags = ['offer', 'bestseller', 'new', 'featured'];
        foreach ($tags as $i => $name) {
            Tag::firstOrCreate(
                ['company_id' => $company->id, 'slug' => $name],
                ['name' => ucfirst($name)]
            );
        }
    }
}
