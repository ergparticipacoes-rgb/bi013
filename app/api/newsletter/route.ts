import { NextRequest, NextResponse } from 'next/server';

// Interface para os dados da newsletter
interface NewsletterData {
  email: string;
  origem?: string; // De onde veio o lead (ex: 'blog', 'home', etc)
}

export async function POST(request: NextRequest) {
  try {
    const body: NewsletterData = await request.json();

    // Validação básica
    if (!body.email) {
      return NextResponse.json(
        { error: 'E-mail é obrigatório' },
        { status: 400 }
      );
    }

    // Validar formato de email (exemplo@dominio.com)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(body.email)) {
      return NextResponse.json(
        { error: 'E-mail inválido. Use o formato: exemplo@dominio.com' },
        { status: 400 }
      );
    }

    // Preparar dados do lead para salvar
    const leadData = {
      email: body.email.toLowerCase().trim(),
      origem: body.origem || 'blog',
      dataCadastro: new Date().toISOString(),
      status: 'ativo',
      tipo: 'newsletter',
    };

    // TODO: Aqui você pode:
    // 1. Salvar no banco de dados (MongoDB, PostgreSQL, etc)
    // 2. Enviar para o dashboard/painel administrativo
    // 3. Integrar com serviço de email marketing (Mailchimp, SendGrid, etc)
    // 4. Salvar em um arquivo/armazenamento temporário

    // Exemplo de log (em produção, substitua por salvamento no banco)
    console.log('Novo lead de newsletter recebido:', leadData);

    // Simular salvamento bem-sucedido
    // Em produção, aqui você salvaria no banco de dados:
    // await db.leads.insertOne(leadData);
    // ou
    // await db.newsletter.insertOne(leadData);

    // Retornar sucesso
    return NextResponse.json(
      { 
        success: true, 
        message: 'E-mail cadastrado com sucesso!',
        id: `lead-${Date.now()}` // ID temporário
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Erro ao processar newsletter:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

// Método GET para listar leads (apenas para admin/equipe)
export async function GET(request: NextRequest) {
  try {
    // TODO: Adicionar autenticação/autorização para admin
    // Verificar se o usuário é admin antes de permitir acesso

    // Exemplo de retorno (em produção, buscar do banco de dados)
    // const leads = await db.leads.find({ tipo: 'newsletter' }).sort({ dataCadastro: -1 });

    return NextResponse.json(
      { 
        message: 'Endpoint para listar leads de newsletter',
        // leads: leads 
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Erro ao buscar leads:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar leads' },
      { status: 500 }
    );
  }
}

