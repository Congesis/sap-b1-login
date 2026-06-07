# CONTRATO DE PRESTAÇÃO DE SERVIÇOS DE DESENVOLVIMENTO DE SOFTWARE E MANUTENÇÃO

Pelo presente instrumento particular, de um lado:

**CONTRATANTE:** EXOMED COMERCIO ATACADISTA DE MEDICAMENTOS LTDA / SELLMED MED PRODUTOS MEDICOS E HOSPITALARES LTDA, pessoa jurídica de direito privado, inscritas sob os respectivos CNPJ sob nº 12.882.932/0001-94 e 37.438.274/0001-77, com sede em RUA DAS MOCAS, 394 e 402 - Arruda - Recife - PE anexo 394 GALPAO 000C, neste ato representada por seu(sua) representante legal Erick Melo, doravante denominada simplesmente CONTRATANTE.

e, de outro lado:

**CONTRATADO (Prestador Autônomo):** Márcio Alexandre de Oliveira Silva, brasileiro, Casado, Desenvolvedor de Software, inscrito no CPF sob nº 025.630.404-18 e RG nº 8.894.758, residente e domiciliado em Rua Arthur Pernambuco de Almeida, 796 - Casa 5 - Janga - Paulista - PE, doravante denominado simplesmente CONTRATADO.

CONTRATANTE e CONTRATADO, em conjunto, denominadas PARTES, resolvem celebrar o presente **Contrato de Prestação de Serviços de Desenvolvimento de Software e Manutenção**, mediante as cláusulas e condições abaixo.

---

## 1. Objeto

1.1. O presente contrato tem por objeto a prestação, pelo CONTRATADO, de serviços de desenvolvimento, implantação e manutenção de um Sistema de Gestão de Licitação Multiempresas, incluindo integração com **SAP** via **API REST**, conforme escopo descrito no **Anexo I (Escopo e Entregáveis)**, bem como serviços de suporte e manutenção após a implantação, conforme **Anexo II (Manutenção e Suporte)**.

1.2. O sistema visa integrar e otimizar o processo de licitação, eliminando planilhas e centralizando informações, com controle multiempresas desde o lançamento de pregões e Editais até o controle de entregas, estoque e faturamento, com **banco de dados dedicado** para gestão dessas operações.

---

## 2. Natureza da Relação (Autonomia)

2.1. O CONTRATADO executará os serviços com autonomia técnica e operacional, sem subordinação jurídica, inexistindo vínculo empregatício, exclusividade, habitualidade obrigatória ou controle de jornada pela CONTRATANTE.

2.2. O CONTRATADO é responsável por seus encargos fiscais e previdenciários decorrentes desta contratação, bem como pela emissão de documento fiscal/recibo aplicável, conforme legislação vigente e orientação contábil das PARTES.

---

## 3. Escopo, Etapas e Entregáveis

3.1. O desenvolvimento será executado em etapas/fases, tomando como referência o escopo proposto pela CONTRATANTE e consolidado no **Anexo I**, incluindo, minimamente:

- Arquitetura/tecnologias: Backend **Node/Express**, Frontend **React**, Banco de Dados **PostgreSQL**, autenticação **JWT** com permissões por perfil Usuario/empresa, infraestrutura com **Docker**, integrações com **SAP** via **API REST**, No entanto, o sistema não será integrado diretamente com o SAP, mas sim com o Service Layer/API, conforme escopo e especificações podendo ocorrer alterações na arquitetura caso se julgue necessário.
- **Fase 1 – Planejamento e Modelagem (4 semanas):** requisitos, arquitetura, padrões, setup, modelagem multi-tenant e migrações.
- **Fase 2 – Desenvolvimento do Core (8 semanas):** agenda de pregões, gestão de licitação (órgãos, empenhos/pedidos, vigências, vinculação de NF), gestão de produtos (códigos, preços, histórico).
- **Fase 3 – Integrações e Estoque (6 semanas):** gestão de estoques, reservas, alertas, integrações SAP, gerenciador de pedidos por empenho, rastreabilidade/trocas, controle de saldos.
- **Fase 4 – Indicadores e Finalização (4 semanas):** dashboards/indicadores, testes, documentação, treinamento e implantação.

3.2. Ajustes e funcionalidades não previstas expressamente no Anexo I serão tratados como **Solicitação de Mudança**, nos termos da Cláusula 6.

---

## 4. Responsabilidades das Partes

### 4.1. Responsabilidades do CONTRATADO

a) Realizar o desenvolvimento conforme escopo contratado, observando boas práticas de segurança e engenharia de software.  
b) Manter repositório de código e versionamento conforme acordado entre as PARTES.  
c) Documentar o sistema conforme previsto no escopo (documentação técnica e de usuário).  
d) Apoiar implantação, treinamento e estabilização conforme Anexo I e Anexo II.  
e) Manter confidencialidade sobre informações e dados a que tiver acesso, nos termos da Cláusula 10.

### 4.2. Responsabilidades da CONTRATANTE

a) Disponibilizar um(a) ponto focal para levantamento de requisitos e validação/aceite.  
b) Disponibilizar acessos, credenciais, ambientes e informações necessárias, incluindo acesso ao SAP (Service Layer/API), usuários de testes e regras de negócio e acesso as dependencias da empresa quando necessario para validar e sanar duvidas relacioandas ao projeto e operação do sistema.  
c) Validar entregas em tempo hábil, fornecendo feedback e aprovações no processo de aceite.  
d) Quando aplicável, prover infraestrutura e acompanhamento (especialmente na opção de manutenção com infraestrutura da CONTRATANTE), conforme Anexo II.

---

## 5. Prazos e Cronograma

5.1. O prazo estimado para execução do desenvolvimento é de **20 a 22 semanas (aproximadamente 5 meses)**, conforme cronograma resumido do Anexo I.

5.2. O cronograma passa a vigorar a partir do **aceite** deste contrato e do cumprimento, pela CONTRATANTE, das condições de início (disponibilização de acessos, ponto focal e requisitos mínimos).

5.3. Prazos poderão ser ajustados por: (i) mudanças de escopo; (ii) dependências externas (SAP, integrações, infra, acesso a dados); (iii) indisponibilidades de validação/aceite pela CONTRATANTE.

---

## 6. Gestão de Mudanças (Change Request)

6.1. Solicitações de alteração, novas funcionalidades, mudanças de regras ou integrações fora do escopo serão formalizadas por escrito (e-mail, ferramenta de gestão, documento), contendo descrição, justificativa e prioridade.

6.2. O CONTRATADO apresentará estimativa de esforço/impacto e, uma vez aprovada, a mudança será incluída mediante **aditivo** (prazo e valor) ou consumo de horas de manutenção, quando aplicável e previamente acordado.

---

## 7. Aceite e Entrega

7.1. As entregas serão disponibilizadas por release (por etapa, sprint ou marco), com ambiente de testes/homologação.

7.2. A CONTRATANTE terá **[3] dias úteis** para validar cada entrega. A ausência de manifestação dentro do prazo poderá caracterizar **aceite tácito**, salvo se houver impedimento formal comunicado.

7.3. Havendo inconformidades, a CONTRATANTE registrará evidências e critérios objetivos para correção, e o CONTRATADO efetuará os ajustes conforme classificado:

- **Correção de defeito (bug)**: sem custo adicional, desde que dentro do escopo e não decorrente de uso indevido ou alteração por terceiros.  
- **Mudança de escopo**: tratar via Cláusula 6.

---

## 8. Remuneração e Condições de Pagamento

### 8.1. Desenvolvimento (Projeto)

8.1.1. O valor total do desenvolvimento, conforme proposta-base, é de **R$ 12.000,00** (doze mil reais), sendo dividido esse custo entre ambas a empresas citadas no contrato, sendo **R$ 6.000,00** para cada uma. estimado para **~848 horas** ao longo de **5 meses**, conforme Anexo I.

8.1.2. Forma de pagamento: **Entrada + 4 parcelas fixas**, sugerindo-se, como referência, **R$ 4.000,00** na entrada e **4 parcelas de R$ 2.000,00 com vencimentos todo dia 18 de cada mês até a entrega do projeto dentro do prazo estipulado** (ajustável por acordo das PARTES).

### 8.2. Manutenção e Suporte (Mensalidade)

8.2.1. Após a implantação, a CONTRATANTE poderá contratar manutenção mensal, elegendo uma das opções do **Anexo II**:
- **Opção 1 (R$ 600,00/mês):** suporte/manutenção + banco de dados em nuvem sob responsabilidade do CONTRATADO, com limite de **20 usuários simultâneos** para empresas do grupo.  
- **Opção 2 (R$ 300,00/mês):** suporte/manutenção com banco de dados em servidor da CONTRATANTE e responsabilidade de acompanhamento/infra por Exomed/Equipe de Infra.

8.2.2. A opção escolhida deverá ser indicada no Anexo II e pode ser alterada por aditivo.

8.3. Tributos e retenções: eventuais retenções legais (ISS, INSS, IRRF, etc.) serão aplicadas conforme legislação, natureza do documento fiscal e orientações contábeis. Os valores aqui descritos consideram **[com/sem]** tributos incluídos, conforme definido no Anexo III.

---

## 9. Propriedade Intelectual e Licenciamento

9.1. Salvo disposição em contrário, o código-fonte, artefatos e documentação desenvolvidos especificamente para a CONTRATANTE no âmbito deste contrato serão cedidos/licenciados à CONTRATANTE após a quitação das obrigações financeiras, respeitados no que concerne:

a) componentes de terceiros (open source) sob suas licenças;  
b) bibliotecas, frameworks e ferramentas;  
c) componentes pré-existentes do CONTRATADO, que poderão ser licenciados de forma não exclusiva quando incorporados.

9.2. A CONTRATANTE poderá utilizar o sistema para as empresas do grupo, nos limites de usuários/infra previstos no Anexo II, vedada a revenda ou sublicenciamento a terceiros sem autorização expressa do CONTRATADO.

---

## 10. Confidencialidade e Proteção de Dados

10.1. As PARTES obrigam-se a manter sigilo sobre informações técnicas, comerciais, estratégicas, credenciais e dados acessados em razão deste contrato.

10.2. Quando houver tratamento de dados pessoais, as PARTES comprometem-se a observar a legislação aplicável, incluindo a **LGPD (Lei nº 13.709/2018)**, adotando medidas de segurança proporcionais ao risco.

---

## 11. Segurança e Acessos

11.1. A CONTRATANTE fornecerá acessos necessários (SAP, ambientes, bancos, APIs, VPN etc.) e poderá revogá-los ao término do contrato.

11.2. O CONTRATADO compromete-se a não compartilhar credenciais e a armazenar segredos de forma segura, evitando exposição em repositórios públicos.

---

## 12. Garantia, Suporte e SLA

12.1. A garantia de correção de defeitos do desenvolvimento, após entrega/aceite, será de até **2 dias**, limitada a correções relacionadas ao escopo entregue.

12.2. As condições de suporte, horários de atendimento, canais, tempos de resposta e severidades serão definidos no **Anexo II**.

---

## 13. Limitação de Responsabilidade

13.1. O CONTRATADO não se responsabiliza por indisponibilidades decorrentes de terceiros (SAP, internet, provedores, infraestrutura da CONTRATANTE, falhas do Service Layer, mudanças de versão do SAP sem homologação, etc.).

13.2. Em qualquer hipótese, a responsabilidade total do CONTRATADO fica limitada ao montante efetivamente pago pela CONTRATANTE nos **últimos 3 (três) meses** anteriores ao evento que originou a reclamação, exceto em caso de dolo comprovado.

---

## 14. Rescisão

14.1. O contrato pode ser rescindido por qualquer das PARTES mediante aviso prévio de **30 (trinta) dias**, sem prejuízo de:

a) pagamento proporcional pelos serviços já executados;  
b) quitação de parcelas vencidas;  
c) entrega de materiais produzidos até a data da rescisão, conforme pagamento.

14.2. A rescisão por descumprimento contratual poderá ocorrer mediante notificação para saneamento em **10 (dez) dias**, persistindo o descumprimento.

---

## 15. Disposições Gerais

15.1. Alterações e aditivos deverão ser realizados por escrito.

15.2. A tolerância de uma PARTE quanto ao descumprimento de qualquer obrigação não implica renúncia de direito.

15.3. Este contrato obriga as PARTES e seus sucessores.

---

## 16. Foro

16.1. Para dirimir quaisquer dúvidas oriundas deste instrumento, as PARTES elegem o foro da comarca de **Paulista - PE**, com renúncia expressa a qualquer outro, por mais privilegiado que seja.

E, por estarem justas e contratadas, firmam o presente instrumento em **[2]** vias de igual teor, ou por assinatura digital.

**[Paulista - PE]**, **[20 de Março de 2026]**.

---

**CONTRATANTE:** ______________________________________  
Nome: **Erick Melo**  
Cargo: **Diretor**  
CNPJ: **12.882.932/0001-94**

**CONTRATADO:** _______________________________________  
Nome: **Márcio Alexandre de Oliveira Silva**  
CPF: **025.630.404-18**

---

# ANEXO I — ESCOPO E ENTREGÁVEIS (Resumo)

## Visão Geral
Sistema de Gestão de Licitação Multiempresas para controle integrado do processo de licitação, com integração ao SAP e banco dedicado para gestão dessas operações.

## Arquitetura / Tecnologias
- Backend: Node, Express, proxy/middleware
- Frontend: React
- Banco: PostgreSQL (multi-tenant)
- Autenticação: JWT + permissões por perfil/empresa
- Integrações: API REST para SAP
- Infra: Docker (containerização)

## Etapas (Cronograma de Referência)
- Fase 1: Planejamento e Modelagem (4 semanas)
- Fase 2: Desenvolvimento do Core (8 semanas)
- Fase 3: Integrações e Gestão de Estoque (6 semanas)
- Fase 4: Indicadores e Finalização (4 semanas)
Tempo estimado total: 20 a 22 semanas.

## Módulos / Funcionalidades Principais
- Agenda de participação de pregões (cadastro, notificações, responsáveis, dashboard)
- Gestão da licitação (órgãos, empenhos/pedidos, vigências, vínculo de NF)
- Gestão de produtos (cadastro, preços, histórico)
- Gestão de estoque (disponibilidade por almoxarifado, reservas, alertas, integração SAP)
- Pedidos por empenho (consulta itens ganhos, geração/envio ao SAP, status autorização/rejeição, controle saldos)
- Trocas e rastreabilidade (SLAs, lotes, motivos de faltas, documentação)
- Indicadores (pregões por empresa/valores, previsibilidade de faturamento, rentabilidade, riscos, SLAs)
- Testes, documentação, treinamento e implantação

---

# ANEXO II — MANUTENÇÃO E SUPORTE (Mensalidades)

## Escopo de Manutenção (comum às opções)
- Correções de bugs
- Correções de funcionalidades dentro do escopo entregue
- Ajustes pontuais de integração com SAP quando necessário

## Opções

### Opção 1 — R$ 600,00/mês
- Suporte e manutenção conforme escopo comum
- Disponibilidade para empresas do grupo limitada a 20 usuários simultâneos
- Banco de dados em servidor na nuvem sob responsabilidade do CONTRATADO

### Opção 2 — R$ 300,00/mês
- Suporte e manutenção conforme escopo comum
- Banco de dados instalado em servidor da CONTRATANTE
- Responsabilidade de infraestrutura/monitoramento por Exomed/Equipe de Infra

## Canais e SLA 
- Canal: **e-mail: marcio@congesis.com.br / Telefone-whatsapp: (81)98512-9947**
- Horário: **[08:00 as 17:00h]**
- Níveis de severidade e tempo de resposta: **[Básico: 12h / Intermediário: 8h / Avançado: 4h]**

---

# ANEXO III — CONDIÇÕES COMERCIAIS (Projeto)

- Prazo estimado: ~5 meses (20 a 22 semanas)
- Esforço estimado: ~848 horas
- Valor total: R$ 12.000,00
- Pagamento: Entrada + 4 parcelas fixas (**valores e datas a definir**)
  - Entrada: R$ 2.000,00 Exomed
  - Entrada: R$ 2.000,00 Sellmed
  - Parcelas Exomed: 4 x R$ 1.000,00 (todo dia 18)
  - Parcelas Sellmed: 4 x R$ 1.000,00 (todo dia 18)

