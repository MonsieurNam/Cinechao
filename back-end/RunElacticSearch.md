# CineChao Search System Setup Guide

## Bước 1: Chạy Dịch vụ Elasticsearch
#################################################################

Đây là "cơ sở dữ liệu tìm kiếm" của chúng ta. Chúng ta sẽ chạy nó bên trong một container Docker.

1. Thêm API key tờ google AI studio vào .env:

GOOGLE_API_KEY="AIzaSyBGU6KEZD3E8epGmlhvkXDj6OqejrwQZfI"

2. Mở một cửa sổ Terminal (hoặc PowerShell) mới. Chạy lệnh sau để tải về và khởi động Elasticsearch. Lần đầu tiên chạy có thể mất vài phút để tải image:

```bash
docker run --name cinechao-es -p 9200:9200 \
  -e "xpack.security.enabled=false" \
  -e "discovery.type=single-node" \
  docker.elastic.co/elasticsearch/elasticsearch:8.14.0
```

> Để yên cửa sổ Terminal này, không đóng nó. Elasticsearch đang chạy và sẵn sàng.

✅ **Kiểm tra**: Mở trình duyệt và truy cập [http://localhost:9200](http://localhost:9200).  
Bạn sẽ thấy một đối tượng JSON chứa thông tin về phiên bản Elasticsearch.

---

## Bước 2: Chuẩn bị Elasticsearch và Nạp Dữ liệu

### 2.1. (Chỉ làm lần đầu) Tạo Cấu trúc Index

Trước khi nạp dữ liệu, chúng ta cần tạo "ngăn chứa" cho phim trong Elasticsearch.

1.  Mở một cửa sổ Terminal **thứ hai**.
2.  Sao chép và chạy toàn bộ lệnh `curl` sau. Lệnh này sẽ định nghĩa cấu trúc dữ liệu cho phim.

    ```bash
    curl -X PUT "http://localhost:9200/movies_cinechao" -H "Content-Type: application/json" -d'
    {
      "mappings": {
        "properties": {
          "movie_name_english": { "type": "text" },
          "director": { "type": "text" },
          "actor": { "type": "text" },
          "content": { "type": "text" },
          "poster_url": { "type": "keyword", "index": false },
          "duration": { "type": "integer" },
          "genres": { "type": "keyword" },
          "production_company": { "type": "keyword" },
          "movie_vector": {
            "type": "dense_vector",
            "dims": 768,
            "index": true,
            "similarity": "cosine"
          }
        }
      }
    }'
    ```

    ✅ **Kiểm tra:** Bạn sẽ nhận được kết quả `{"acknowledged":true,...}`.

### 2.2. Nạp Dữ liệu vào Index

Chúng ta cần "sao chép" dữ liệu phim từ cơ sở dữ liệu SQL Server chính sang Elasticsearch.

1. Mở một cửa sổ Terminal thứ hai.
2. Di chuyển vào thư mục `back-end` của dự án.

```bash
cd back-end
```

```bash
npm i
```

3. Chạy lệnh:

```bash
npm run sync:es
```

> Đợi cho đến khi bạn thấy thông báo:
>
> 🎉 Đồng bộ hóa thành công X bộ phim!  
> --- KẾT THÚC QUÁ TRÌNH ĐỒNG BỘ HÓA ---

Bạn chỉ cần chạy lệnh này một lần sau khi cài đặt, hoặc mỗi khi dữ liệu phim trong SQL Server thay đổi lớn.

✅ **Kiểm tra**: Mở trình duyệt và truy cập  
[http://localhost:9200/movies_cinechao/\_count](http://localhost:9200/movies_cinechao/_count)  
Bạn sẽ thấy count khớp với số phim đã được đồng bộ.

---

## Bước 3: Chạy Backend & Frontend

### 3.1. Backend

Trong cửa sổ Terminal của `back-end`, chạy lệnh:

```bash
npm run dev
```

### 3.2. Frontend

1. Mở một cửa sổ **Terminal thứ ba**.
2. Di chuyển vào thư mục `front-end` của dự án.

```bash
cd movie-theater
```

3. Chạy lệnh:

```bash
npm run dev
```

---

🎉 **Hoàn tất!** Bây giờ toàn bộ hệ thống đã sẵn sàng.
