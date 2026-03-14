<?php

namespace App\Policies;

use App\Models\ElectronicDocument;
use App\Models\User;

class ElectronicDocumentPolicy
{
    public function viewAny(User $user): bool
    {
        return (bool) $user;
    }

    public function view(User $user, ElectronicDocument $document): bool
    {
        return $user->isSuperAdmin() || $user->company_id === $document->company_id;
    }

    public function update(User $user, ElectronicDocument $document): bool
    {
        return $this->view($user, $document);
    }
}
