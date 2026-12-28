# AZ Dental урилга

Ажилтнуудад зориулсан 3D урилга. GitHub Pages дээр ажиллана. Текст, бүртгэл Supabase-д хадгалагдана.

- `index.html`: урилга. Зочин нэрээ бичээд нэртэй урилгын зургаа авна
- `admin.html`: текст засах, бүртгүүлсэн хүмүүсийг харах
- `story.js`, `story.webp`: нэртэй урилга, Instagram Story зураг
- `supabase/setup.sql`: мэдээллийн сангийн бүтэц, эрх
- `config.js`: Supabase-ийн хаяг, publishable түлхүүр

## Supabase холбох

1. **Authentication > Users > Add user > Create new user** хэсэгт админы имэйл, урт нууц үг оруулна.
2. **SQL Editor** дээр `supabase/setup.sql` файлыг бүхлээр нь тавиад **Run** дарна.
3. **Connect** цонхноос Project URL, publishable түлхүүрийг авч `config.js`-д бичнэ.

`secret`, `service_role` түлхүүр, мэдээллийн сангийн нууц үгийг энэ repo-д хэзээ ч бүү оруулаарай.
