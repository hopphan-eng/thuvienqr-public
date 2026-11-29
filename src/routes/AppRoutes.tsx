import { Route, Routes } from 'react-router-dom';
import { MainLayout } from '../layouts/MainLayout';
import { HomePage } from '../pages/HomePage';
import { EcosystemPage } from '../pages/EcosystemPage';
import { ProductsPage } from '../pages/ProductsPage';
import { ProductDetailPage } from '../pages/ProductDetailPage';
import { FeaturesPage } from '../pages/FeaturesPage';
import { DemoPage } from '../pages/DemoPage';
import { LibraryDemoRoomPage } from '../pages/LibraryDemoRoomPage';
import { GuidePage } from '../pages/GuidePage';
import { ContactPage } from '../pages/ContactPage';
import { VideoStudioPage } from '../pages/VideoStudioPage';
import { NotFoundPage } from '../pages/NotFoundPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/demo/thuvien-qr" element={<LibraryDemoRoomPage />} />
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/ecosystem" element={<EcosystemPage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/:slug" element={<ProductDetailPage />} />
        <Route path="/video-studio" element={<VideoStudioPage />} />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/demo" element={<DemoPage />} />
        <Route path="/guide" element={<GuidePage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
