import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { LazyImage, ProgressiveImage, AvatarImage } from '../../components/ui/LazyImage';

// Mock IntersectionObserver
const mockIntersectionObserver = vi.fn();
mockIntersectionObserver.mockReturnValue({
  observe: () => null,
  unobserve: () => null,
  disconnect: () => null
});
window.IntersectionObserver = mockIntersectionObserver;

describe('LazyImage Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('LazyImage', () => {
    it('should render with placeholder initially', () => {
      render(
        <LazyImage
          src="test-image.jpg"
          alt="Test image"
          placeholder="Loading..."
        />
      );

      expect(screen.getByText('Loading...')).toBeInTheDocument();
    });

    it('should render image when loaded', async () => {
      render(
        <LazyImage
          src="test-image.jpg"
          alt="Test image"
          placeholder="Loading..."
        />
      );

      // Simulate image load
      const img = screen.getByRole('img', { hidden: true });
      Object.defineProperty(img, 'complete', { value: true });
      Object.defineProperty(img, 'naturalHeight', { value: 100 });
      
      // Trigger load event
      img.dispatchEvent(new Event('load'));

      await waitFor(() => {
        expect(screen.getByAltText('Test image')).toBeInTheDocument();
      });
    });

    it('should show error state when image fails to load', async () => {
      render(
        <LazyImage
          src="invalid-image.jpg"
          alt="Test image"
          placeholder="Loading..."
          errorPlaceholder="Failed to load"
        />
      );

      const img = screen.getByRole('img', { hidden: true });
      img.dispatchEvent(new Event('error'));

      await waitFor(() => {
        expect(screen.getByText('Failed to load')).toBeInTheDocument();
      });
    });

    it('should apply custom className', () => {
      render(
        <LazyImage
          src="test-image.jpg"
          alt="Test image"
          className="custom-class"
        />
      );

      const container = screen.getByTestId('lazy-image-container');
      expect(container).toHaveClass('custom-class');
    });
  });

  describe('ProgressiveImage', () => {
    it('should render low quality image first', () => {
      render(
        <ProgressiveImage
          lowQualitySrc="low-quality.jpg"
          highQualitySrc="high-quality.jpg"
          alt="Progressive image"
        />
      );

      const img = screen.getByAltText('Progressive image');
      expect(img).toHaveAttribute('src', 'low-quality.jpg');
    });

    it('should switch to high quality image when loaded', async () => {
      render(
        <ProgressiveImage
          lowQualitySrc="low-quality.jpg"
          highQualitySrc="high-quality.jpg"
          alt="Progressive image"
        />
      );

      const img = screen.getByAltText('Progressive image');
      
      // Simulate high quality image load
      Object.defineProperty(img, 'complete', { value: true });
      Object.defineProperty(img, 'naturalHeight', { value: 100 });
      img.dispatchEvent(new Event('load'));

      await waitFor(() => {
        expect(img).toHaveAttribute('src', 'high-quality.jpg');
      });
    });
  });

  describe('AvatarImage', () => {
    it('should render image when src is provided', () => {
      render(
        <AvatarImage
          src="avatar.jpg"
          alt="User avatar"
          fallback="JD"
        />
      );

      expect(screen.getByAltText('User avatar')).toBeInTheDocument();
    });

    it('should show fallback when no src provided', () => {
      render(
        <AvatarImage
          alt="User avatar"
          name="John Doe"
        />
      );

      expect(screen.getByText('JD')).toBeInTheDocument();
    });

    it('should show fallback when image fails to load', async () => {
      render(
        <AvatarImage
          src="invalid-avatar.jpg"
          alt="User avatar"
          name="John Doe"
        />
      );

      const img = screen.getByAltText('User avatar');
      img.dispatchEvent(new Event('error'));

      await waitFor(() => {
        expect(screen.getByText('JD')).toBeInTheDocument();
      });
    });

    it('should apply size classes correctly', () => {
      render(
        <AvatarImage
          src="avatar.jpg"
          alt="User avatar"
          name="John Doe"
          size="lg"
        />
      );

      const container = screen.getByTestId('avatar-container');
      expect(container).toBeInTheDocument();
    });
  });
});