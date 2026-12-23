<?php
declare(strict_types=1);
if (session_status() !== PHP_SESSION_ACTIVE) {
    session_set_cookie_params(['httponly'=>true,'secure'=>(!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off'),'samesite'=>'Lax','path'=>'/']);
    session_start();
}
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');
require_once __DIR__ . '/database.php';
function body(): array { $v=json_decode(file_get_contents('php://input'),true); return is_array($v)?$v:$_POST; }
function send(array $data, int $status=200): never { http_response_code($status); echo json_encode($data, JSON_UNESCAPED_UNICODE|JSON_INVALID_UTF8_SUBSTITUTE); exit; }
function ok(array $data=[]): never { send(['success'=>true]+$data); }
function fail(string $message,int $status=400): never { send(['success'=>false,'message'=>$message],$status); }
function user(): ?array { return $_SESSION['user'] ?? null; }
function require_login(): array { $u=user(); if(!$u) fail('Please log in to continue.',401); return $u; }
function require_role(array $roles): array { $u=require_login(); if(!in_array($u['role'],$roles,true)) fail('You do not have permission for this action.',403); return $u; }
function clean_text($v,int $max=500): string { return mb_substr(trim((string)$v),0,$max); }
