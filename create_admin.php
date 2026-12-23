<?php
require_once __DIR__.'/config/database.php';
if(PHP_SAPI!=='cli'){http_response_code(403);exit('Run this file from Command Prompt or PowerShell only.');}
echo "FoodShare administrator setup\n";
$name=trim(readline('Admin name: '));$email=strtolower(trim(readline('Admin email: ')));echo 'Admin password: ';$password=trim(stream_get_line(STDIN,1024,PHP_EOL));
if($name===''||!filter_var($email,FILTER_VALIDATE_EMAIL)||strlen($password)<10){exit("Enter a valid name/email and a password of at least 10 characters.\n");}
$hash=password_hash($password,PASSWORD_DEFAULT);$role='admin';$st=$conn->prepare('INSERT INTO users(name,email,password_hash,role) VALUES(?,?,?,?)');$st->bind_param('ssss',$name,$email,$hash,$role);$st->execute();echo "Admin account created. Delete or move this setup file after use.\n";
