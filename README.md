# IVECO 智慧服务平台 - 部署与使用手册

本系统是一套基于现代容器技术构建的汽车售后服务管理平台，采用标准的前后端分离架构。数据层采用 PostgreSQL 关系型数据库，具备高可用、易扩展、数据安全等企业级特性。平台包含管理后台、PC 官网和移动端应用。

---

## 第一部分：部署手册 (Deployment Guide)

本节主要面向运维工程师或系统管理员，指导如何将系统部署至服务器。

### 1. 环境准备

在部署之前，请确保服务器已安装以下基础环境：
*   **Docker Engine**: 版本 20.10+
*   **Docker Compose**: 版本 2.0+

### 2. 配置环境变量

在项目根目录下创建 `.env` 文件，用于配置数据库连接和 API 密钥。以下是示例内容，请根据实际情况修改：

```dotenv
# .env 文件示例

# PostgreSQL 数据库配置 (如果docker-compose.yml中使用默认值，此处可省略)
# DB_USER=iveco_admin
# DB_PASS=iveco_secret_pass
# DB_NAME=iveco_service_db

# Gemini API 密钥 (用于 AI 智能助手功能)
# 获取方法请参考：https://ai.google.dev/
API_KEY=YOUR_GEMINI_API_KEY_HERE
```
**重要提示：** 请将 `YOUR_GEMINI_API_KEY_HERE` 替换为您的实际 Gemini API 密钥。如果暂时不需要AI功能，可留空或注释。

### 3. 系统架构概览

系统由 5 个 Docker 容器组成，通过 Docker Compose 进行编排：
1.  **db (PostgreSQL)**: 核心数据库，存储工单、资讯、用户信息等所有业务数据。
2.  **api-server**: Node.js 后端服务，处理业务逻辑、数据接口，连接数据库。监听在容器内部 `3000` 端口。
3.  **admin-portal**: 基于 React 开发的管理后台，通过 Nginx 托管提供服务。在宿主机 `8081` 端口可访问。
4.  **web-portal**: 基于 React 开发的 PC 端官方网站，通过 Nginx 托管提供服务。在宿主机 `8082` 端口可访问。
5.  **mobile-app**: 基于 React 开发的移动端应用，通过 Nginx 托管提供服务。在宿主机 `8083` 端口可访问。

### 4. 一键部署

在项目根目录下（包含 `docker-compose.yml` 的目录），打开终端执行：

```bash
# 构建镜像并启动所有服务（后台运行）
docker-compose up -d --build
```
此命令将根据 `docker-compose.yml` 和项目中的 Dockerfile 构建所有服务镜像，并在后台启动容器。

### 5. 验证部署

执行 `docker ps` 命令查看容器状态，确保所有 5 个容器的状态均为 `Up`。

| 服务名称      | 端口映射    | 用途          | 访问地址 (示例)       |
| :------------ | :---------- | :------------ | :-------------------- |
| **api-server** | 3000:3000   | 后端 API      | `http://[服务器IP]:3000/api` |
| **admin-portal** | 8081:80     | 管理后台      | `http://[服务器IP]:8081`   |
| **web-portal** | 8082:80     | 客户官网      | `http://[服务器IP]:8082`   |
| **mobile-app** | 8083:80     | 客户移动端应用 | `http://[服务器IP]:8083`   |

*注意：首次启动时，API 服务会等待数据库初始化，可能需要 10-20 秒才能完全就绪。在全部就绪前，前端应用可能会出现短暂的连接错误。*

### 6. 停止与移除服务

```bash
# 停止并移除所有服务容器、网络和匿名卷
docker-compose down
# 如果要移除所有相关数据卷 (包括数据库数据)，请谨慎使用:
# docker-compose down -v
```

### 7. 数据持久化与备份

*   **持久化**：数据库文件存储在 Docker Volume `postgres_data` 中，确保在容器重启或删除后数据不会丢失。
*   **数据备份**：
    ```bash
    docker exec -t iveco-db pg_dumpall -c -U iveco_admin > dump_$(date +%Y-%m-%d_%H-%M-%S).sql
    ```
    此命令将数据库所有数据导出到项目根目录下的 SQL 文件中。请定期执行备份以防数据丢失。

### 8. (可选) 本地开发

如果您想在本地进行开发或调试，而非通过 Docker 部署：

1.  **克隆项目**：
    ```bash
    git clone https://github.com/your-username/your-repo-name.git # 替换为您的实际仓库地址
    cd your-repo-name
    ```
2.  **安装依赖**：
    ```bash
    npm install
    ```
3.  **启动后端服务**：
    确保本地运行了 PostgreSQL 数据库，并根据 `server.js` 中的配置（或 `.env` 文件）调整数据库连接参数。
    ```bash
    npm start # 启动 Node.js API 服务，默认监听 3000 端口
    ```
4.  **启动前端应用**：
    您可以选择性地启动某个前端应用进行开发。例如，启动管理后台：
    ```bash
    npm run dev # 这将启动 Vite 开发服务器，通常在 5173 端口
    ```
    您可能需要修改前端代码中的 API 请求地址，指向本地后端 `http://localhost:3000`。

---

## 第二部分：使用手册 (User Manual)

本节主要面向业务人员、服务站经理及最终客户，介绍平台各项功能的使用。

### 1. 管理后台 (访问端口: 8081)

这是服务站工作人员的核心操作界面，用于管理用户、工单和服务内容。

*   **登录系统**：
    *   访问地址：`http://[服务器IP]:8081`
    *   默认管理员账号：`admin`
    *   默认密码：`iveco2024`
    **重要提示：** 首次登录后，强烈建议立即修改默认密码以确保系统安全。
*   **工作台 (Dashboard)**：
    *   提供实时数据概览，包括“今日进厂台次”和“在修车辆数”等关键指标。
*   **用户管理**：
    *   查看、添加、编辑和删除系统用户（管理员、操作员、客户）。
*   **维修工单管理**：
    *   **新建工单**：创建新的维修工单，录入车辆信息（车牌、车型、里程）、服务项目、车主信息和接待顾问。
    *   **状态流转**：管理工单生命周期，支持在“待接车”、“维修中”、“缺配件”、“已完工”等状态之间切换。
    *   **查询与筛选**：根据车牌、工单号、状态等条件快速查找工单。
*   **内容发布 (CMS)**：
    *   发布和管理“服务套餐”或“新闻资讯”等内容。
    *   支持配置价格、原始价格、上架/下架状态（草稿/发布）。
    *   发布后的内容会实时同步至客户官网和移动端应用。

### 2. 客户官网 (访问端口: 8082)

这是面向 PC 端车主的展示门户，提供品牌信息、服务介绍和在线互动。

*   **首页**：展示品牌形象、最新公司新闻、特色服务和活动。
*   **服务套餐**：浏览由管理后台发布的各类保养套餐、维修活动，价格公开透明。
*   **AI 智能助手**：页面右下角集成了 AI 智能助手，可提供在线咨询、解答常见的售后技术问题。

### 3. 移动端应用 (访问端口: 8083)

这是面向手机用户的轻量级应用，方便车主随时随地获取服务。

*   *建议使用手机浏览器访问，或在桌面浏览器中开启“移动设备模拟模式” (通常通过 F12 开发者工具)。*
*   **首页功能**：提供快速入口，如“预约服务”、“道路救援”、“配件商城”（示例性功能）、活动轮播和热门服务推荐。
*   **个人中心**：模拟车主登录（点击“点击登录”即可模拟身份，无需真实注册流程），查看个人信息、车辆信息和历史工单记录。

---

## 常见问题排查 (Troubleshooting)

**Q: 启动后无法登录管理后台或前端页面显示错误？**
A: 请检查 `api-server` 容器日志 (`docker logs iveco-api-server`)。如果提示数据库连接失败，通常是因为数据库初始化需要时间。API 服务会自动重试连接，请等待 10-20 秒后再尝试访问。同时，请确保 `.env` 文件中的 `API_KEY` 已正确配置。

**Q: 如何修改数据库密码或默认管理员密码？**
A:
1.  **数据库密码**：修改 `docker-compose.yml` 中 `db` 服务的 `POSTGRES_PASSWORD` 环境变量，以及 `api-server` 服务中 `DB_PASS` 环境变量，确保两者一致。修改后需要重新执行 `docker-compose up -d --build`。
2.  **默认管理员密码**：登录管理后台后，通过用户管理功能修改 `admin` 用户的密码。强烈建议首次登录后立即修改此密码。

---
---

# IVECO Smart Service Platform - Deployment and User Manual

This system is a car after-sales service management platform built with modern container technology, adopting a standard front-end and back-end separation architecture. The data layer utilizes a PostgreSQL relational database, offering enterprise-grade features such as high availability, scalability, and data security. The platform includes an admin backend, a PC official website, and a mobile application.

---

## Part One: Deployment Guide

This section is primarily for operations engineers or system administrators, guiding them on how to deploy the system to a server.

### 1. Environment Preparation

Before deployment, please ensure the following basic environments are installed on your server:
*   **Docker Engine**: Version 20.10+
*   **Docker Compose**: Version 2.0+

### 2. Configure Environment Variables

Create a `.env` file in the project root directory to configure database connection and API keys. Below is an example, please modify it according to your actual situation:

```dotenv
# .env file example

# PostgreSQL Database Configuration (can be omitted if using default values in docker-compose.yml)
# DB_USER=iveco_admin
# DB_PASS=iveco_secret_pass
# DB_NAME=iveco_service_db

# Gemini API Key (for AI Smart Assistant function)
# How to get it: https://ai.google.dev/
API_KEY=YOUR_GEMINI_API_KEY_HERE
```
**Important Note:** Please replace `YOUR_GEMINI_API_KEY_HERE` with your actual Gemini API Key. If AI functionality is not needed for now, you can leave it blank or commented out.

### 3. System Architecture Overview

The system consists of 5 Docker containers orchestrated by Docker Compose:
1.  **db (PostgreSQL)**: The core database, storing all business data such as work orders, news, and user information.
2.  **api-server**: Node.js backend service, handling business logic, data interfaces, and connecting to the database. It listens on port `3000` inside the container.
3.  **admin-portal**: A React-based administration backend, served by Nginx. Accessible on host port `8081`.
4.  **web-portal**: A React-based PC official website, served by Nginx. Accessible on host port `8082`.
5.  **mobile-app**: A React-based mobile application, served by Nginx. Accessible on host port `8083`.

### 4. One-Click Deployment

In the project root directory (the directory containing `docker-compose.yml`), open a terminal and execute:

```bash
# Build images and start all services (in background)
docker-compose up -d --build
```
This command will build all service images based on `docker-compose.yml` and the project's Dockerfiles, then start the containers in the background.

### 5. Verify Deployment

Execute `docker ps` to check the container status and ensure all 5 containers are `Up`.

| Service Name   | Port Mapping | Purpose          | Access Address (Example)         |
| :------------- | :----------- | :--------------- | :------------------------------- |
| **api-server** | 3000:3000    | Backend API      | `http://[SERVER_IP]:3000/api`    |
| **admin-portal** | 8081:80      | Admin Backend    | `http://[SERVER_IP]:8081`        |
| **web-portal** | 8082:80      | Customer Official Website | `http://[SERVER_IP]:8082`        |
| **mobile-app** | 8083:80      | Customer Mobile App | `http://[SERVER_IP]:8083`        |

*Note: On first startup, the API service will wait for database initialization, which may take 10-20 seconds to be fully ready. Frontend applications might experience temporary connection errors before everything is ready.*

### 6. Stop and Remove Services

```bash
# Stop and remove all service containers, networks, and anonymous volumes
docker-compose down
# To remove all associated data volumes (including database data), use with caution:
# docker-compose down -v
```

### 7. Data Persistence and Backup

*   **Persistence**: Database files are stored in the Docker Volume `postgres_data`, ensuring data is not lost after container restarts or deletions.
*   **Data Backup**:
    ```bash
    docker exec -t iveco-db pg_dumpall -c -U iveco_admin > dump_$(date +%Y-%m-%d_%H-%M-%S).sql
    ```
    This command exports all database data to an SQL file in the project root directory. Please perform regular backups to prevent data loss.

### 8. (Optional) Local Development

If you wish to develop or debug locally instead of deploying via Docker:

1.  **Clone the Project**:
    ```bash
    git clone https://github.com/your-username/your-repo-name.git # Replace with your actual repository address
    cd your-repo-name
    ```
2.  **Install Dependencies**:
    ```bash
    npm install
    ```
3.  **Start Backend Service**:
    Ensure a PostgreSQL database is running locally, and adjust database connection parameters according to the configuration in `server.js` (or your `.env` file).
    ```bash
    npm start # Starts the Node.js API service, defaults to listening on port 3000
    ```
4.  **Start Frontend Application**:
    You can optionally start a specific frontend application for development. For example, to start the Admin Backend:
    ```bash
    npm run dev # This will start the Vite development server, usually on port 5173
    ```
    You may need to modify the API request addresses in the frontend code to point to the local backend `http://localhost:3000`.

---

## Part Two: User Manual

This section is primarily for business personnel, service station managers, and end customers, introducing the various functions of the platform.

### 1. Admin Backend (Access Port: 8081)

This is the core operational interface for service station staff, used to manage users, work orders, and service content.

*   **Log in to the System**:
    *   Access Address: `http://[SERVER_IP]:8081`
    *   Default Administrator Account: `admin`
    *   Default Password: `iveco2024`
    **Important Note:** After the first login, it is strongly recommended to immediately change the default password to ensure system security.
*   **Workbench (Dashboard)**:
    *   Provides a real-time data overview, including key metrics like "Number of Vehicles Entered Today" and "Number of Vehicles Under Repair".
*   **User Management**:
    *   View, add, edit, and delete system users (administrators, operators, customers).
*   **Work Order Management**:
    *   **Create Work Order**: Create new maintenance work orders, enter vehicle information (license plate, model, mileage), service items, owner information, and service advisor.
    *   **Status Flow**: Manage the work order lifecycle, supporting transitions between statuses like "Pending Reception", "Under Repair", "Missing Parts", and "Completed".
    *   **Query and Filter**: Quickly find work orders based on criteria such as license plate, order number, and status.
*   **Content Publishing (CMS)**:
    *   Publish and manage content such as "Service Packages" or "News & Information".
    *   Supports configuring prices, original prices, and on-shelf/off-shelf status (Draft/Published).
    *   Published content will be synchronized in real-time to the customer official website and mobile application.

### 2. Customer Official Website (Access Port: 8082)

This is a display portal for PC users, providing brand information, service introductions, and online interaction.

*   **Homepage**: Displays brand image, latest company news, featured services, and events.
*   **Service Packages**: Browse various maintenance packages and repair activities published from the admin backend, with transparent pricing.
*   **AI Smart Assistant**: An AI smart assistant is integrated into the bottom right corner of the page, providing online consultation and answering common after-sales technical questions.

### 3. Mobile Application (Access Port: 8083)

This is a lightweight application for mobile users, making it convenient for car owners to access services anytime, anywhere.

*   *It is recommended to access using a mobile browser, or enable "Mobile Device Simulation Mode" in a desktop browser (usually via F12 Developer Tools).*
*   **Homepage Functions**: Provides quick entry points such as "Service Booking", "Roadside Assistance", "Parts Store" (illustrative feature), activity carousels, and popular service recommendations.
*   **Personal Center**: Simulate car owner login (click "Click to Login" to simulate identity, no real registration process required) to view personal information, vehicle information, and historical work order records.

---

## Troubleshooting

**Q: Unable to log in to the admin backend or frontend page shows errors after startup?**
A: Please check the `api-server` container logs (`docker logs iveco-api-server`). If a database connection failure is indicated, it is usually because database initialization takes time. The API service will automatically retry the connection, please wait 10-20 seconds before attempting to access again. Also, ensure that the `API_KEY` in your `.env` file is correctly configured.

**Q: How to change database passwords or default administrator password?**
A:
1.  **Database Password**: Modify the `POSTGRES_PASSWORD` environment variable for the `db` service and the `DB_PASS` environment variable for the `api-server` service in `docker-compose.yml`, ensuring they are consistent. After modification, you need to re-execute `docker-compose up -d --build`.
2.  **Default Administrator Password**: After logging into the admin backend, change the `admin` user's password through the user management function. It is strongly recommended to change this password immediately after the first login.

"# Car-After-sales-Service-Management-Platform" 
