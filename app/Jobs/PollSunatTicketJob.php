<?php

namespace App\Jobs;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class PollSunatTicketJob implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public int $electronicDocumentId
    ) {}

    public function handle(): void
    {
        // Reserved for asynchronous SUNAT flows that return tickets.
    }
}
