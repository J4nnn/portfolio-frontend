import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { BlogService } from './blog.service';

describe('BlogService', () => {
  let service: BlogService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient()],
    });
    service = TestBed.inject(BlogService);
  });

  describe('stripLeadingH1', () => {
    it('removes a leading "# Title" line', () => {
      const input = '# My Title\n\nFirst paragraph.';
      const output = (
        service as unknown as { stripLeadingH1: (md: string) => string }
      ).stripLeadingH1(input);
      expect(output).toBe('First paragraph.');
    });

    it('leaves markdown alone when no leading H1 is present', () => {
      const input = 'Just some prose.\n\n## A subsection';
      const output = (
        service as unknown as { stripLeadingH1: (md: string) => string }
      ).stripLeadingH1(input);
      expect(output).toBe(input);
    });
  });

  describe('estimateReadingTime', () => {
    it('returns at least 1 minute for very short input', () => {
      const t = (
        service as unknown as { estimateReadingTime: (md: string) => number }
      ).estimateReadingTime('hi');
      expect(t).toBe(1);
    });

    it('scales roughly with word count at ~220 wpm', () => {
      const words = Array.from({ length: 660 }, () => 'word').join(' ');
      const t = (
        service as unknown as { estimateReadingTime: (md: string) => number }
      ).estimateReadingTime(words);
      expect(t).toBe(3);
    });
  });

  describe('renderMarkdown', () => {
    it('renders markdown to HTML', () => {
      const html = (
        service as unknown as { renderMarkdown: (md: string) => string }
      ).renderMarkdown('**bold**');
      expect(html).toContain('<strong>bold</strong>');
    });

    it('sanitizes <script> tags via DOMPurify', () => {
      const html = (
        service as unknown as { renderMarkdown: (md: string) => string }
      ).renderMarkdown('safe <script>alert(1)</script>');
      expect(html).not.toContain('<script');
    });
  });
});
