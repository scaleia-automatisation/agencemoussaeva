-- Bloc 3 : les documents publics des prestations (plaquettes PDF) sont stockés dans « medias ».
update storage.buckets
set allowed_mime_types = array['image/png','image/jpeg','image/webp','image/avif','image/svg+xml','application/pdf'],
    file_size_limit = 10485760
where id = 'medias';
