# Configuração Mercado Pago

## Variáveis de Ambiente

Adicione as seguintes variáveis no arquivo `.env.local`:

```env
MERCADOPAGO_ACCESS_TOKEN=
MERCADOPAGO_PUBLIC_KEY=
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## Integração

A estrutura está preparada para integração com Mercado Pago:

- ✅ Função `handleAssinar` implementada em `components/PlansSection.tsx`
- ✅ API route criada em `app/api/checkout/route.ts`
- ✅ Mapeamento de planos (START, PRO, ELITE) configurado
- ✅ Logs de debug ativos no console

## Próximos Passos

1. Obter credenciais do Mercado Pago
2. Adicionar as variáveis de ambiente no `.env.local`
3. Instalar SDK do Mercado Pago: `npm install mercadopago`
4. Descomentar o código de integração em `app/api/checkout/route.ts`
5. Descomentar o código de redirecionamento em `components/PlansSection.tsx`

