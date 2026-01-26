// Performance optimization utilities

// Lazy load images with Intersection Observer
export function setupLazyLoading() {
  if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          if (img.dataset.src) {
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
            imageObserver.unobserve(img);
          }
        }
      });
    });

    document.querySelectorAll('img[data-src]').forEach(img => {
      imageObserver.observe(img);
    });
  }
}

// Preload critical resources
export function preloadCriticalAssets(urls) {
  urls.forEach(url => {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = url.endsWith('.css') ? 'style' : 'script';
    link.href = url;
    document.head.appendChild(link);
  });
}

// Debounce for performance
export function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Throttle for performance
export function throttle(func, limit) {
  let inThrottle;
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

// Measure performance
export function measurePerformance(name, fn) {
  const start = performance.now();
  const result = fn();
  const end = performance.now();
  
  if (result instanceof Promise) {
    return result.then(res => {
      console.log(`[Performance] ${name}: ${(end - start).toFixed(2)}ms`);
      return res;
    });
  }
  
  console.log(`[Performance] ${name}: ${(end - start).toFixed(2)}ms`);
  return result;
}

// Bundle size checker
export function checkBundleSize() {
  if (window.performance?.getEntriesByType) {
    const resources = performance.getEntriesByType('resource');
    const totalSize = resources.reduce((sum, resource) => {
      return sum + (resource.transferSize || 0);
    }, 0);
    
    console.log(`[Bundle Size] Total: ${(totalSize / 1024 / 1024).toFixed(2)} MB`);
    
    const jsFiles = resources.filter(r => r.name.endsWith('.js'));
    const jsSize = jsFiles.reduce((sum, r) => sum + (r.transferSize || 0), 0);
    console.log(`[Bundle Size] JS: ${(jsSize / 1024 / 1024).toFixed(2)} MB`);
  }
}

// Check for memory leaks
export function monitorMemory() {
  if (performance.memory) {
    setInterval(() => {
      const { usedJSHeapSize, totalJSHeapSize, jsHeapSizeLimit } = performance.memory;
      const percentUsed = (usedJSHeapSize / jsHeapSizeLimit * 100).toFixed(2);
      
      if (percentUsed > 90) {
        console.warn(`[Memory] High usage: ${percentUsed}%`);
      }
    }, 30000); // Check every 30 seconds
  }
}