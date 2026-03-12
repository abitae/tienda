<?php

namespace App\Exceptions;

use Exception;

class NoPaymentGatewayResolvedException extends Exception
{
    public function __construct(string $message = 'No payment gateway could be resolved for this order.')
    {
        parent::__construct($message);
    }
}
