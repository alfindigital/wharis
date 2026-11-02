import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import BottomNav from "@/components/BottomNav";
import Index from "./pages/Index";
import Panduan from "./pages/Panduan";
import Riwayat from "./pages/Riwayat";
import Pengaturan from "./pages/Pengaturan";
import NotFound from "./pages/NotFound";

const App = () => (
  <TooltipProvider>
    <Toaster />
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/panduan" element={<Panduan />} />
        <Route path="/riwayat" element={<Riwayat />} />
        <Route path="/pengaturan" element={<Pengaturan />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <BottomNav />
    </BrowserRouter>
  </TooltipProvider>
);

export default App;
