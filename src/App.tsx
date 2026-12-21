import { Route, Routes } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import BottomNav from "@/components/BottomNav";
import Index from "./views/Index";
import Panduan from "./views/Panduan";
import Riwayat from "./views/Riwayat";
import Pengaturan from "./views/Pengaturan";
import NotFound from "./views/NotFound";

const App = () => (
  <TooltipProvider>
    <Toaster />
    <>
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/panduan" element={<Panduan />} />
        <Route path="/riwayat" element={<Riwayat />} />
        <Route path="/pengaturan" element={<Pengaturan />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <BottomNav />
    </>
  </TooltipProvider>
);

export default App;
