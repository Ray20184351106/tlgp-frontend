# 使用 Nginx 官方镜像作为基础镜像
FROM nginx:alpine

# 将本地构建好的 dist 目录内容复制到 Nginx 的 HTML 目录下
COPY dist/ /usr/share/nginx/html/

# 可选：复制自定义的 Nginx 配置文件（如果你有）
# COPY nginx.conf /etc/nginx/nginx.conf

# 暴露 80 端口（Nginx 默认端口）
EXPOSE 80

# 启动 Nginx 服务（Nginx 镜像默认启动命令）
# CMD ["nginx", "-g", "daemon off;"] # 这行通常不需要，因为 nginx 镜像默认包含