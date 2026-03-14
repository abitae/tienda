<?php

namespace App\Notifications;

use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Notifications\Messages\MailMessage;

class CustomerResetPasswordNotification extends ResetPassword
{
    public function toMail($notifiable): MailMessage
    {
        $url = url(route('storefront.password.reset', [
            'token' => $this->token,
            'email' => $notifiable->getEmailForPasswordReset(),
        ], false));

        return (new MailMessage)
            ->subject('Recupera el acceso a tu cuenta')
            ->line('Recibimos una solicitud para restablecer la contraseña de tu cuenta de cliente.')
            ->action('Restablecer contrasena', $url)
            ->line('Si no solicitaste este cambio, puedes ignorar este correo.');
    }
}
