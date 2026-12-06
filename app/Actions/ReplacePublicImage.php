<?php

namespace App\Actions;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use Throwable;

class ReplacePublicImage
{
    /**
     * Save a replacement image and update its model reference safely.
     *
     * @param  array<string, mixed>  $attributes
     */
    public function execute(
        Model $model,
        array $attributes,
        UploadedFile $image,
        string $directory,
    ): void {
        $disk = Storage::disk('public');
        $oldPath = $model->getAttribute('image');
        $originalAttributes = $model->getAttributes();
        $newPath = $image->store($directory, 'public');

        if (! is_string($newPath) || $newPath === '') {
            throw new RuntimeException('Unable to store the replacement image.');
        }

        try {
            DB::transaction(function () use ($model, $attributes, $newPath): void {
                if (! $model->update([...$attributes, 'image' => $newPath])) {
                    throw new RuntimeException('Unable to update the image record.');
                }
            });
        } catch (Throwable $exception) {
            $this->deleteAfterFailure($newPath);

            throw $exception;
        }

        if (! is_string($oldPath) || $oldPath === '') {
            return;
        }

        try {
            $this->deleteOrFail($oldPath);
        } catch (Throwable $exception) {
            try {
                DB::transaction(function () use ($model, $originalAttributes): void {
                    if (! $model->forceFill($originalAttributes)->save()) {
                        throw new RuntimeException('Unable to restore the original image reference.');
                    }
                });

                $this->deleteOrFail($newPath);
            } catch (Throwable $compensationException) {
                report($compensationException);
            }

            throw $exception;
        }
    }

    private function deleteAfterFailure(string $path): void
    {
        try {
            $this->deleteOrFail($path);
        } catch (Throwable $exception) {
            report($exception);
        }
    }

    private function deleteOrFail(string $path): void
    {
        if (! Storage::disk('public')->delete($path)) {
            throw new RuntimeException('Unable to remove an obsolete image file.');
        }
    }
}
