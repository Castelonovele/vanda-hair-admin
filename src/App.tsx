import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import AdminLayout from "@/components/AdminLayout";
import DashboardPage from "@/pages/DashboardPage";
import ProdutosPage from "@/pages/ProdutosPage";
import ProdutoFormPage from "@/pages/ProdutoFormPage";
import CategoriasPage from "@/pages/CategoriasPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AdminLayout><DashboardPage /></AdminLayout>} />
          <Route path="/produtos" element={<AdminLayout><ProdutosPage /></AdminLayout>} />
          <Route path="/produtos/novo" element={<AdminLayout><ProdutoFormPage /></AdminLayout>} />
          <Route path="/produtos/:id/editar" element={<AdminLayout><ProdutoFormPage /></AdminLayout>} />
          <Route path="/categorias" element={<AdminLayout><CategoriasPage /></AdminLayout>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
