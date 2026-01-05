import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { OrcamentoActions } from "./orcamento-actions";
import { Orcamento } from "@/types/database";
import { Plus } from "lucide-react";
import Link from "next/link";

// Tipos possíveis de status
const statusMap: Record<string, { label: string; color: string }> = {
  pago: { label: "Pago", color: "bg-green-500" },
  pendente: { label: "Pendente", color: "bg-yellow-500" },
  cancelado: { label: "Cancelado", color: "bg-red-500" },
};

interface OrcamentosPageProps {
  orcamentos: Orcamento[];
}

export default function OrcamentosPage({ orcamentos }: OrcamentosPageProps) {
  console.log('OrcamentosPage received orcamentos:', orcamentos)
  console.log('Orcamentos length:', orcamentos?.length)
  console.log('Orcamentos type:', typeof orcamentos)

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  if (!orcamentos || orcamentos.length === 0) {
    console.log('No orçamentos found, showing empty state')
    return (
      <div className="p-6">
        <Card className="shadow-md">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Meus Orçamentos</CardTitle>
            <Link href="/">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Novo Orçamento
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8 text-gray-500">
              <p>Nenhum orçamento encontrado.</p>
              <p className="text-sm">Crie seu primeiro orçamento para começar.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6">
      <Card className="shadow-md">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Meus Orçamentos</CardTitle>
          <Link href="/">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Novo Orçamento
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Número</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Data Emissão</TableHead>
                <TableHead>Validade</TableHead>
                <TableHead>Valor</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orcamentos.map((orc) => (
                <TableRow key={orc.id}>
                  <TableCell className="font-medium">#{orc.orcamento.numero}</TableCell>
                  <TableCell>{orc.orcamento.cliente.nome}</TableCell>
                  <TableCell>{formatDate(orc.orcamento?.dataEmissao || '')}</TableCell>
                  <TableCell>{formatDate(orc.orcamento?.dataValidade || '')}</TableCell>
                  <TableCell className="font-medium">{formatCurrency(orc.orcamento?.total || 0)}</TableCell>
                  <TableCell>
                    <Badge className={`${statusMap[orc.orcamento.status || 'pendente'].color} text-white`}>
                      {statusMap[orc.orcamento.status || 'pendente'].label}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <OrcamentoActions 
                      orcamentoId={orc.id} 
                      orcamentoData={orc.orcamento}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
