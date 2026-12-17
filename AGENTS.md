# mojo mojo Blog Rules

本仓库是 bakamio 的个人博客（Astro）。写作主稿与归档在 `Gang-and-Co-Atelier`（Atelier）；本文件只维护博客侧的工程、排版与发布规则。

## 与 Atelier 同步原则

- 正文、标题、图注默认与 Atelier 主稿保持双向一致（改一边同步另一边），除非存在以下博客专属适配或用户特别说明；拿不准时主动说明：
  - 博客正文不写 `# H1`（由 `PostMeta.astro` 渲染 frontmatter `title`）；
  - `projects` 栏目文章标题省略 `App+1｜` 前缀；
  - 博客图片需 Web 预处理，Atelier 保留原图。
- 发布或更新博客后，同步回写 Atelier 对应作品的 `publication_channels`、`blog_published` 与 `blog_url`。

## 文章与 Frontmatter 规范

- 文件路径：`src/content/posts/<slug>.md`，`<slug>` 复用 Atelier 的英文短名，生成 URL `/posts/<slug>/`。
- 标题分隔符统一使用全角 `｜`（前后不加空格）。
- `pubDate` 使用原渠道最早公开发布日期。
- `section`：`'articles' | 'journal' | 'projects'`（默认 `'articles'`）。
  - `articles` 需填写 `topic`：`'Travel' | '管理人日記' | '新玩意' | 'Pro Tips' | 'Rabbit Holes'`。
  - `projects` 必配 `description`（一句话简介）与 `banner`（封面图）。
- 站内文章互链统一写 `/posts/<slug>/`，不留 Obsidian `[[双链]]`。

## 图片与图注

- 图片统一按文章存放于 `src/content/posts/images/<slug>/`，正文与 `banner` 使用相对路径 `./images/<slug>/...`。
- 迁入前做 Web 预处理：静态图长边限制 1800px 并转为高质量 WebP（保留 EXIF 方向）；GIF 保持原动图不转静态。
- 独立段落的图片若带非空 `alt`，由 `src/utils/rehype-image-caption.ts` 自动渲染为 `<figure><figcaption>`。`alt` 只写真实图注，不留文件名、纯数字或随机 ID。
- 正文图片在展示层全局限高 `min(72dvh, 42rem)` 并居中保持比例，点击图片通过原生 `<dialog>` 放大查看原图。

## 排版与字体维护

- **Yomogi 字重**：`--site-lettering`（Yomogi 手写体）默认笔画偏细，新增导航、标签或装饰文字样式时主动配 `-webkit-text-stroke`（约 `0.18px–0.3px`）与足够不透明度，避免发淡过细。
- **表格**：`table th` 保持左对齐且 `white-space: nowrap`。
- **字体子集**：`public/fonts/*.woff2` 为静态子集。原字体缓存在 `.cache/fonts/`（已 `.gitignore`），`pnpm build` 的 `prebuild` 会自动运行 `scripts/subset-fonts.ts --skip-if-missing` 扫描 `src/` 重新裁剪三套子集。新增或修改文章后，本地执行一次 `pnpm build` 并将更新后的 `public/fonts/*.woff2` 一并提交，防止上线缺字或基线错位。
