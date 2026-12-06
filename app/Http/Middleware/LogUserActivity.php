<?php

namespace App\Http\Middleware;

use App\Models\UserActivity;
use Closure;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Routing\Route;
use Symfony\Component\HttpFoundation\Response;

class LogUserActivity
{
    public function handle(Request $request, Closure $next): Response
    {
        $actorId = $request->user()?->getAuthIdentifier();
        $response = $next($request);
        $actorId ??= $request->user()?->getAuthIdentifier();

        if (
            $actorId === null
            || ! in_array($request->method(), ['POST', 'PUT', 'PATCH', 'DELETE'], true)
            || $response->getStatusCode() >= 400
            || ($request->hasSession() && $request->session()->has('errors'))
        ) {
            return $response;
        }

        $route = $request->route();

        if (! $route instanceof Route || $route->getName() === null) {
            return $response;
        }

        $subject = collect($route->parametersWithoutNulls())
            ->first(fn (mixed $parameter): bool => $parameter instanceof Model);

        UserActivity::create([
            'user_id' => $actorId,
            'route_name' => $route->getName(),
            'method' => $request->method(),
            'subject_type' => $subject ? class_basename($subject) : null,
            'subject_id' => $subject ? (string) $subject->getKey() : null,
            'status_code' => $response->getStatusCode(),
        ]);

        return $response;
    }
}
