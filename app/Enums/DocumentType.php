<?php

namespace App\Enums;

final class DocumentType
{
    public const DNI = 'dni';
    public const RUC = 'ruc';
    public const CE = 'ce';
    public const PASSPORT = 'passport';

    public static function values(): array
    {
        return [self::DNI, self::RUC, self::CE, self::PASSPORT];
    }
}
