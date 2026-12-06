<?php

namespace App\Http\Controllers;

use Illuminate\Database\Migrations\Migrator;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class DatabaseMaintenanceController extends Controller
{
    public function index(Request $request, Migrator $migrator): Response
    {
        abort_unless(
            $request->user()->hasRole('Super Admin')
                && $request->user()->can('settings.manage_system'),
            403,
        );

        $connectionName = config('database.default');
        $driver = config("database.connections.{$connectionName}.driver");
        $connectionStatus = 'unavailable';
        $migrationStatus = 'unavailable';
        $appliedMigrations = null;
        $pendingMigrations = null;

        try {
            DB::connection($connectionName)->getPdo();
            $connectionStatus = 'connected';
        } catch (Throwable $exception) {
            report($exception);
        }

        if ($connectionStatus === 'connected') {
            try {
                $migrationFiles = $migrator->getMigrationFiles([
                    database_path('migrations'),
                    ...$migrator->paths(),
                ]);
                $ranMigrations = $migrator->repositoryExists()
                    ? $migrator->getRepository()->getRan()
                    : [];
                $pending = array_diff(array_keys($migrationFiles), $ranMigrations);

                $appliedMigrations = count($ranMigrations);
                $pendingMigrations = count($pending);
                $migrationStatus = $pendingMigrations === 0
                    ? 'up_to_date'
                    : 'pending';
            } catch (Throwable $exception) {
                report($exception);
            }
        }

        return Inertia::render('database/maintenance', [
            'connectionStatus' => $connectionStatus,
            'driver' => $this->driverLabel($driver),
            'migrationStatus' => $migrationStatus,
            'appliedMigrations' => $appliedMigrations,
            'pendingMigrations' => $pendingMigrations,
            'checkedAt' => now()->toDateTimeString(),
        ]);
    }

    private function driverLabel(mixed $driver): string
    {
        return match ($driver) {
            'mysql' => 'MySQL',
            'mariadb' => 'MariaDB',
            'pgsql' => 'PostgreSQL',
            'sqlite' => 'SQLite',
            'sqlsrv' => 'SQL Server',
            default => 'Other',
        };
    }
}
