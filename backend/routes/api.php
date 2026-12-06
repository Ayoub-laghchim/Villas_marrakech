<?php

use App\Http\Controllers\Api\Admin\ReportController;
use App\Http\Controllers\Api\Admin\ReservationController as AdminReservationController;
use App\Http\Controllers\Api\Admin\UserController as AdminUserController;
use App\Http\Controllers\Api\Admin\VillaController as AdminVillaController;
use App\Http\Controllers\Api\Admin\VillaImageController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ReservationController;
use App\Http\Controllers\Api\VillaController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::get('/hello', function () {
    return ['message' => 'Hello from Laravel'];
});
Route::get('/villas', [VillaController::class, 'index']);
Route::get('/villas/{villa:slug}', [VillaController::class, 'show']);

Route::get('/villas/{villa:slug}/availability', [ReservationController::class, 'availability']);
Route::post('/villas/{villa:slug}/reservations', [ReservationController::class, 'store'])
    ->middleware('throttle:10,1'); // max 10 requests per minute per visitor

Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:5,1');
Route::post('/client/register', [AuthController::class, 'registerClient'])->middleware('throttle:5,1');
Route::post('/client/login', [AuthController::class, 'loginClient'])->middleware('throttle:5,1');

Route::middleware(['auth:sanctum', 'client'])->prefix('client')->group(function () {
    Route::get('/reservations', [AuthController::class, 'clientReservations']);
    Route::post('/logout', [AuthController::class, 'logoutClient']);
});

Route::middleware(['auth:sanctum', 'admin'])->prefix('admin')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/reservations', [AdminReservationController::class, 'index']);
    Route::patch('/reservations/{reservation}', [AdminReservationController::class, 'update']);
    Route::get('/reports', [ReportController::class, 'index']);
    Route::get('/villas', [AdminVillaController::class, 'index']);
    Route::get('/users', [AdminUserController::class, 'index']);
    Route::patch('/users/{user}/role', [AdminUserController::class, 'updateRole']);
    Route::post('/villas', [AdminVillaController::class, 'store']);
    Route::put('/villas/{villa}', [AdminVillaController::class, 'update']);
    Route::post('/villas/{villa}/images', [VillaImageController::class, 'store']);
    Route::delete('/villas/{villa}/images/{image}', [VillaImageController::class, 'destroy']);
    Route::patch('/villas/{villa}/images/{image}/cover', [VillaImageController::class, 'setCover']);
});
