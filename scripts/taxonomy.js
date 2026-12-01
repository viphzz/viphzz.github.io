// NexT 8 has no `categories`/`tags` layout (only singular `category`/`tag`).
// Register tags so the index pages can render their own lists.
hexo.extend.tag.register('category_list', function () {
  const categories = hexo.locals.get('categories');
  if (!categories || !categories.length) return '<p>暂无分类</p>';
  let html = '<ul class="category-list">';
  categories.forEach(function (category) {
    if (!category.length) return;
    const url = hexo.config.root + category.path;
    html += '<li><a href="' + url + '">' + category.name + ' (' + category.length + ')</a></li>';
  });
  return html + '</ul>';
});

hexo.extend.tag.register('tag_list', function () {
  const tags = hexo.locals.get('tags');
  if (!tags || !tags.length) return '<p>暂无标签</p>';
  let html = '<ul class="tag-list">';
  tags.forEach(function (tag) {
    if (!tag.length) return;
    const url = hexo.config.root + tag.path;
    html += '<li><a href="' + url + '">' + tag.name + ' (' + tag.length + ')</a></li>';
  });
  return html + '</ul>';
});
