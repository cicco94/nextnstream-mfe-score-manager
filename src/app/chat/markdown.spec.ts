import { renderMarkdown } from './markdown';

describe('renderMarkdown', () => {
  it('renders bold, italic and code', () => {
    expect(renderMarkdown('The first is **MELO_**, *really* with `552210`')).toBe(
      '<p>The first is <strong>MELO_</strong>, <em>really</em> with <code>552210</code></p>',
    );
  });

  it('does not format inside code or snake_case words', () => {
    expect(renderMarkdown('`**x**` and my_user_name')).toBe('<p><code>**x**</code> and my_user_name</p>');
  });

  it('renders bullet and numbered lists', () => {
    expect(renderMarkdown('Top:\n1. **a** - 10\n2. b - 5\n\n- x\n- y')).toBe(
      '<p>Top:</p><ol><li><strong>a</strong> - 10</li><li>b - 5</li></ol><ul><li>x</li><li>y</li></ul>',
    );
  });

  it('splits paragraphs on blank lines and keeps single line breaks', () => {
    expect(renderMarkdown('a\nb\n\nc')).toBe('<p>a<br>b</p><p>c</p>');
  });

  it('escapes HTML', () => {
    expect(renderMarkdown('<img src=x onerror="alert(1)"> **<b>**')).toBe(
      '<p>&lt;img src=x onerror=&quot;alert(1)&quot;&gt; <strong>&lt;b&gt;</strong></p>',
    );
  });
});
