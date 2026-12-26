    location = /pengcheng/api/report {
        if ($request_method !~ ^(OPTIONS|POST)$) { return 405; }
        client_max_body_size 2k;
        client_body_buffer_size 4k;
        client_body_timeout 10s;
        proxy_pass http://127.0.0.1:18741;
        proxy_pass_request_headers off;
        proxy_set_header Host localhost;
        proxy_set_header Origin $http_origin;
        proxy_set_header Access-Control-Request-Method $http_access_control_request_method;
        proxy_set_header Content-Type $content_type;
        proxy_connect_timeout 2s;
        proxy_read_timeout 6s;
        proxy_next_upstream off;
        access_log off;
        add_header X-Content-Type-Options nosniff always;
    }
    location = /pengcheng/feedback {
        default_type text/html;
        add_header Cache-Control "no-store" always;
        add_header Referrer-Policy no-referrer always;
        add_header X-Content-Type-Options nosniff always;
        try_files /pengcheng/feedback.html =404;
    }
