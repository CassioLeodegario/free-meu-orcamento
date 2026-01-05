"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Eye, Edit, Copy, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { OrcamentoData } from "@/types/database";

interface OrcamentoActionsProps {
  orcamentoId: string;
  orcamentoData: OrcamentoData;
}

export function OrcamentoActions({ orcamentoId, orcamentoData }: OrcamentoActionsProps) {
  const router = useRouter();

  const handleView = () => {
    // Redirect to root with view mode
    const params = new URLSearchParams({
      mode: 'view',
      orcamentoId: orcamentoId,
      data: JSON.stringify(orcamentoData)
    });
    router.push(`/?${params.toString()}`);
  };

  const handleEdit = () => {
    // Redirect to root with edit mode
    const params = new URLSearchParams({
      mode: 'edit',
      orcamentoId: orcamentoId,
      data: JSON.stringify(orcamentoData)
    });
    router.push(`/?${params.toString()}`);
  };

  const handleDuplicate = () => {
    // Redirect to root with duplicate mode (creates new orçamento based on existing one)
    const params = new URLSearchParams({
      mode: 'duplicate',
      data: JSON.stringify(orcamentoData)
    });
    router.push(`/?${params.toString()}`);
  };

  const handleDelete = async () => {
    if (confirm('Tem certeza que deseja excluir este orçamento?')) {
      try {
        // TODO: Implement delete functionality
        console.log('Delete orçamento:', orcamentoId);
        // Refresh the page or update the list
        router.refresh();
      } catch (error) {
        console.error('Error deleting orçamento:', error);
      }
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={handleView}>
          <Eye className="mr-2 h-4 w-4" />
          Visualizar
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleEdit}>
          <Edit className="mr-2 h-4 w-4" />
          Editar
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleDuplicate}>
          <Copy className="mr-2 h-4 w-4" />
          Reutilizar
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem 
          onClick={handleDelete}
          className="text-red-600 focus:text-red-600"
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Excluir
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}