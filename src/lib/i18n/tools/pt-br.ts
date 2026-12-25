import type { CategoryCopyOverrides, ToolCopyOverrides } from './types';

export const categoriesPtbr: CategoryCopyOverrides = {
  json: {
    blurb: 'Leia, verifique, corrija, compare e remodele JSON sem sair da página.',
  },
  jwt: {
    blurb: 'Leia o que um token está declarando e confira que ele foi mesmo assinado.',
  },
  text: {
    name: 'Texto',
    blurb: 'Meça um texto e deixe-o em ordem.',
  },
  encode: {
    name: 'Codificação',
    blurb: 'Coloque textos, arquivos e URLs em uma forma segura para transmitir, e leia-os de volta.',
  },
};

export const toolsPtbr: ToolCopyOverrides = {
  'json-formatter': {
    name: 'Formatador JSON',
    tagline: 'Formate uma resposta ilegível, ou minifique-a',
    does: ['Formatar', 'Minificar em uma linha', 'Ordenar chaves', 'Indentação 2 / 4 / tab'],
    title: 'Formatador JSON — formatar e minificar',
    description:
      'Formatador e minificador JSON gratuito. Formate com qualquer indentação, compacte em uma linha ou ordene as chaves. Roda no seu navegador.',
    overview:
      'Um formatador e minificador JSON em um só. Formate com dois, três ou quatro espaços ou tabulações, compacte o documento de volta para uma única linha, ou ordene alfabeticamente as chaves de cada objeto para que dois arquivos se comparem de forma limpa no controle de versão. O resultado se atualiza enquanto você digita, e o documento nunca é enviado.',
    faqs: [
      {
        q: 'Qual a diferença entre formatar e minificar JSON?',
        a: 'Formatar acrescenta indentação e quebras de linha para deixar a estrutura legível. Minificar remove cada byte de espaço em branco opcional, que é o que você quer antes de colocar JSON em uma variável de ambiente, em uma URL ou na rede. Ambos produzem os mesmos dados.',
      },
      {
        q: 'Por que eu iria querer ordenar as chaves?',
        a: 'Dois documentos que descrevem a mesma coisa mas listam as chaves em ordens diferentes produzem um diff de texto barulhento. Ordenar as chaves alfabeticamente os deixa idênticos byte a byte onde coincidem, então só as mudanças reais aparecem no controle de versão.',
      },
      {
        q: 'Ele dá conta de arquivos muito grandes?',
        a: 'Sim. A análise e a formatação rodam em um Web Worker, então documentos de vários megabytes são reformatados sem a página deixar de responder enquanto você digita.',
      },
      {
        q: 'Meu JSON é enviado para um servidor?',
        a: 'Nunca. O formatador é JavaScript rodando na sua própria aba e não existe backend para onde enviar nada. Ele continua funcionando com a rede desconectada.',
      },
    ],
    keywords: [
      'formatador json',
      'formatar json online',
      'json formatter português',
      'minificar json',
      'json bonito',
      'formatador json grátis',
      'formatar json sem enviar arquivo',
    ],
  },

  'json-viewer': {
    name: 'Visualizador JSON',
    tagline: 'Explore um payload grande demais para percorrer rolando',
    does: [
      'Árvore recolhível',
      'Buscar chaves e valores',
      'Copiar qualquer caminho',
      'Aguenta 100 mil+ nós',
    ],
    title: 'Visualizador JSON — árvore recolhível com busca',
    description:
      'Visualizador JSON gratuito. Explore qualquer documento como árvore recolhível e colorida, busque chaves e valores, copie caminhos. Roda no navegador.',
    overview:
      'Um visualizador JSON que transforma uma parede de texto em uma estrutura que dá para ler. Cole uma resposta de API, um arquivo de configuração ou uma linha de log e explore como uma árvore recolhível — colorida por tipo, pesquisável por chave ou valor, com cada caminho a um clique da sua área de transferência. Nada é enviado: o documento é analisado nesta aba.',
    faqs: [
      {
        q: 'É seguro colar dados de produção neste visualizador JSON?',
        a: 'Sim. O documento nunca sai do seu navegador. Não há upload, nem análise no servidor, nem requisição que carregue seus dados — você pode se desconectar da rede e o visualizador continua funcionando. Abra o painel de Rede do seu navegador enquanto usa e verá que nada do editor é enviado a lugar nenhum.',
      },
      {
        q: 'Que tamanho de arquivo JSON ele consegue abrir?',
        a: 'Documentos de vários megabytes são tranquilos. A análise roda em um Web Worker, então a página nunca congela, e só as linhas da árvore que estão na tela são renderizadas, então documentos com centenas de milhares de nós continuam fluidos para rolar.',
      },
      {
        q: 'Como copio o caminho até um valor?',
        a: 'Passe o cursor por qualquer linha e clique no botão de caminho. Você recebe o caminho completo até aquele valor, pronto para colar no seu código ou em uma expressão jq.',
      },
      {
        q: 'Custa alguma coisa ou precisa de conta?',
        a: 'Não. Todas as ferramentas do UtilDock são gratuitas, sem anúncios, sem cadastro e sem limite de uso.',
      },
    ],
    keywords: [
      'visualizador json',
      'ver json online',
      'json viewer português',
      'explorador json',
      'visualizador json online grátis',
      'abrir json grande online',
    ],
  },

  'json-validator': {
    name: 'Validador JSON',
    tagline: 'Encontre a linha exata que algo está rejeitando',
    does: ['Linha e coluna exatas', 'JSON Schema 2020-12 / 2019-09 / 07', 'Pular para cada erro'],
    title: 'Validador JSON — erros de sintaxe e de esquema',
    description:
      'Validador JSON gratuito. Linha e coluna exatas de qualquer erro de sintaxe, mais validação com JSON Schema. Roda no seu navegador.',
    overview:
      'Um validador JSON que diz onde está o problema, não apenas que existe um. Cada erro de sintaxe é relatado com a linha e a coluna exatas e sublinhado no editor. Ligue a verificação de esquema e o formato dos seus dados também é validado, contra JSON Schema draft 2020-12, 2019-09 ou 07. Tanto o documento quanto o esquema ficam nesta aba.',
    faqs: [
      {
        q: 'Por que meu JSON está inválido se parece correto?',
        a: 'As causas comuns são chaves ou strings entre aspas simples em vez de duplas, uma chave sem aspas, uma vírgula faltando ou uma quebra de linha ou barra invertida sem escape dentro de uma string. O validador aponta a linha e a coluna exatas para você ver qual é.',
      },
      {
        q: 'Quais drafts do JSON Schema são suportados?',
        a: 'Os drafts 2020-12, 2019-09 e 07, incluindo as palavras-chave de formato padrão como date-time, email e uri. Cada violação é listada com o caminho, e clicar em uma leva até ela no documento.',
      },
      {
        q: 'Meus dados ou meu esquema são enviados para algum lugar?',
        a: 'Não. A validação roda como JavaScript na sua própria aba, então um payload de produção ou um esquema interno nunca sai da sua máquina. Não existe servidor que pudesse recebê-los.',
      },
      {
        q: 'Ele valida JSON Lines ou JSON com comentários?',
        a: 'Comentários e vírgulas finais: sim. O documento é verificado, você é avisado de que não é JSON estrito e um botão os remove. JSON Lines ainda não é suportado.',
      },
    ],
    keywords: [
      'validador json',
      'validar json online',
      'json schema validator',
      'verificar sintaxe json',
      'validador json online grátis',
      'validador json schema online',
    ],
  },

  'json-fix': {
    name: 'Corretor JSON',
    tagline: 'Conserte JSON com erros e veja cada alteração',
    does: ['Aspas e vírgulas', 'Chaves sem aspas', 'Literais do Python', 'Cada alteração listada'],
    title: 'Corrigir JSON — conserte JSON inválido online',
    description:
      'Corrija JSON grátis online: aspas, vírgulas, chaves sem aspas e colchetes não fechados, com cada alteração listada. Roda no seu navegador.',
    overview:
      'Um corretor de JSON que mostra o que faz. Cole um documento que não pode ser analisado e a versão corrigida aparece ao lado, com uma lista de cada alteração, a linha em que foi feita e uma marca em tudo o que precisou ser suposto. Se não for possível seguir o documento, nada é alterado e você fica sabendo onde está o problema. O reparo roda nesta aba, então o documento nunca é enviado.',
    faqs: [
      {
        q: 'Que erros de JSON ele consegue corrigir?',
        a: 'Aspas simples ou tipográficas, chaves e texto sem aspas, vírgulas e dois-pontos faltando, vírgulas duplicadas, e True, False e None do Python. Ele também escapa quebras de linha, tabulações e barras invertidas soltas dentro de strings, reescreve números como .5 ou +1, transforma NaN, Infinity e undefined em null e fecha colchetes e chaves que ficaram abertos no fim do documento.',
      },
      {
        q: 'O que ele não consegue corrigir?',
        a: 'Em geral, uma aspa faltando, uma chave sem valor, colchetes que não combinam ou qualquer coisa fora do documento em si, como um bloco de código Markdown, uma chamada de função em volta ou um segundo valor JSON depois dele. Nesses casos ele não muda nada e informa a linha e a coluna em que parou.',
      },
      {
        q: 'Posso confiar no JSON corrigido?',
        a: 'O resultado sempre pode ser analisado, mas isso não prova que diz o que o autor queria. As alterações baseadas em suposição ficam marcadas: confira essas primeiro. Dois erros passam fácil: aspas sem escape dentro de uma string podem ser lidas como o início de uma nova chave, e um caminho do Windows como C:\\temp já contém um escape válido, \\t, então continua sendo uma tabulação.',
      },
      {
        q: 'O que acontece com comentários e vírgulas finais?',
        a: 'Eles são removidos do resultado e contados, porque o JSON estrito não permite nenhum dos dois. Desative “Tornar estrito” para mantê-los, por exemplo em um tsconfig.json.',
      },
      {
        q: 'Meu JSON é enviado para ser corrigido?',
        a: 'Não. O reparo é um conjunto de regras fixas em JavaScript que roda na sua própria aba. Nenhum servidor nem modelo de IA participa, e funciona com a rede desconectada.',
      },
    ],
    keywords: [
      'corrigir json',
      'consertar json',
      'corrigir json online',
      'reparar json',
      'json repair',
      'corrigir json inválido',
      'fix json',
    ],
  },

  'json-diff': {
    name: 'Comparador JSON',
    tagline: 'Veja o que realmente mudou entre dois documentos',
    does: [
      'Comparação estrutural',
      'Ignora a ordem das chaves',
      'Pareia itens por id',
      'Lado a lado',
    ],
    title: 'Comparar JSON — diferenças entre dois documentos',
    description:
      'Comparador JSON gratuito. Compare dois documentos lado a lado com adições, remoções e valores alterados em cores. Roda no seu navegador.',
    overview:
      'Um comparador JSON em que você pode editar. Os dois documentos ficam lado a lado como editores vivos com a diferença desenhada entre eles: vermelho marca o que só o JSON 1 tem, verde o que só o JSON 2 tem, e as setas do meio copiam um bloco nos dois sentidos, então você reconcilia o par enquanto lê. Nenhum dos lados é a referência. E como o veredicto é estrutural e não textual, chaves reordenadas e indentação diferente nunca contam como mudanças.',
    faqs: [
      {
        q: 'Qual a diferença entre um diff de JSON e um diff de texto?',
        a: 'Um diff de texto compara caracteres, então reformatar um arquivo ou reordenar as chaves aparece como centenas de mudanças. Esta ferramenta analisa os dois documentos primeiro e compara valores, então só são relatadas as diferenças que mudam o que o JSON significa.',
      },
      {
        q: 'Como os arrays são comparados?',
        a: 'Os elementos são pareados por identidade quando existe uma — um campo id, key, uuid ou name. Por isso inserir um elemento no começo relata uma única adição em vez de reescrever todos os elementos seguintes, e elementos que apenas se moveram são relatados como movimentos.',
      },
      {
        q: 'A ordem das chaves ou a formatação afetam o resultado?',
        a: 'Não. Ordem das chaves, indentação e espaços no fim da linha são ignorados. Dois documentos que só diferem na formatação são comparados como idênticos.',
      },
      {
        q: 'Os dois documentos são enviados para algum lugar?',
        a: 'Não. Ambos são analisados e comparados em um Web Worker dentro desta aba. Nada é enviado a um servidor, o que importa quando você está comparando dois payloads de produção.',
      },
    ],
    keywords: [
      'comparar json',
      'comparador json',
      'json diff online',
      'diferença entre dois json',
      'comparar dois arquivos json',
      'json diff online grátis',
    ],
  },

  'json-csv': {
    name: 'Conversor JSON CSV',
    tagline: 'Converta JSON em CSV, ou CSV em JSON',
    does: ['Nas duas direções', 'Objetos aninhados achatados', 'Números exatos', 'Vírgula, ponto e vírgula ou tab'],
    title: 'Converter JSON para CSV, e CSV para JSON',
    description:
      'Converta JSON para CSV e CSV para JSON grátis online. Achata objetos aninhados e preserva números longos e zeros à esquerda. Roda no navegador.',
    overview:
      'Um conversor que funciona nas duas direções e não muda seus dados em silêncio. O JSON vira uma tabela com uma linha por objeto, e um arquivo CSV vira uma lista de objetos. IDs longos mantêm todos os dígitos, zeros à esquerda permanecem, e o que precisou ser renomeado ou ignorado é informado junto do resultado. A conversão roda nesta aba, então o documento nunca é enviado.',
    faqs: [
      {
        q: 'Como um JSON aninhado vira CSV?',
        a: 'Objetos aninhados são achatados em colunas com ponto: {"customer": {"city": "Paris"}} vira uma coluna chamada customer.city. Uma lista dentro de uma linha é escrita como JSON em uma única célula. Toda chave encontrada em qualquer objeto ganha uma coluna, na ordem em que aparece pela primeira vez.',
      },
      {
        q: 'Ele altera números longos ou zeros à esquerda?',
        a: 'Não. Os números do JSON são copiados dígito por dígito. A partir de CSV, uma coluna só vira numérica se todas as células preenchidas forem números que podem ser escritos de volta exatamente iguais. Uma coluna com 007, +91, 1.50, 1e5 ou um inteiro grande demais para o JavaScript continua como texto. Você também pode desativar a detecção de tipos.',
      },
      {
        q: 'O que se perde na conversão?',
        a: 'O CSV não informa o tipo de um valor. Null, uma string vazia e uma chave ausente viram uma célula vazia, e o texto "5" fica igual ao número 5. Na volta para JSON, colunas com ponto continuam como chaves planas do tipo customer.city, e listas continuam como texto.',
      },
      {
        q: 'O que acontece com um arquivo CSV bagunçado?',
        a: 'Linhas curtas demais ficam sem as chaves que faltam, e células a mais ganham colunas próprias. Nomes de coluna repetidos ou vazios são trocados, e linhas em branco são ignoradas. Tudo isso é informado acima do resultado. Uma célula entre aspas que nunca é fechada é um erro, mostrado com linha e coluna.',
      },
      {
        q: 'É seguro abrir o CSV no Excel ou em outra planilha?',
        a: 'Uma célula que começa com =, +, - ou @ pode ser executada como fórmula. O conversor avisa quando encontra texto assim, e “Neutralizar fórmulas” coloca um apóstrofo na frente. O Excel também arredonda números com mais de 15 dígitos e remove zeros à esquerda ao abrir um CSV diretamente. Para evitar isso, importe o arquivo, escolha UTF-8 e defina essas colunas como texto.',
      },
      {
        q: 'Meus dados são enviados?',
        a: 'Não. A conversão é JavaScript rodando em um Web Worker na sua própria aba. Nenhum servidor participa, e ela funciona com a rede desconectada.',
      },
    ],
    keywords: [
      'json para csv',
      'csv para json',
      'converter json para csv',
      'converter csv para json',
      'conversor json csv',
      'json to csv',
    ],
  },

  'json-typescript': {
    name: 'Conversor JSON TypeScript',
    tagline: 'Transforme um documento JSON em tipos TypeScript',
    does: ['Interfaces ou tipos', 'Chaves opcionais', 'Uniões e null', 'Formas iguais, um só tipo'],
    title: 'Converter JSON para TypeScript — interfaces',
    description:
      'Converta JSON para TypeScript grátis online. Gera interfaces ou tipos com chaves opcionais, uniões e nomes legíveis. Roda no navegador.',
    overview:
      'Cole um documento JSON, como a resposta de uma API, e receba as declarações TypeScript enquanto digita. Cada objeto aninhado ganha um tipo com nome, os objetos de uma lista são reunidos em um só, e uma chave que só alguns têm é marcada como opcional. Os tipos dizem o que o documento mostra e nada mais. Eles são gerados nesta aba, então o documento nunca é enviado.',
    faqs: [
      {
        q: 'Como ele decide que uma chave é opcional?',
        a: 'Comparando objetos que estão no mesmo lugar, como os itens de uma lista. Se faltar em um deles uma chave que outro tem, a chave recebe um ponto de interrogação. Com um único objeto não há o que comparar, então todas as chaves são obrigatórias. Uma amostra maior gera tipos melhores.',
      },
      {
        q: 'O que acontece com null, listas vazias e objetos vazios?',
        a: 'Um valor que às vezes é null vira uma união como string | null, e um que é sempre null recebe o tipo null. Uma lista vazia vira unknown[] e um objeto vazio vira Record<string, unknown>, porque o documento não diz o que eles conteriam. Complete à mão ou cole um exemplo em que estejam preenchidos.',
      },
      {
        q: 'Como os tipos são nomeados?',
        a: 'Pela chave em que aparecem, em PascalCase, com os itens de uma lista no singular quando as regras do inglês permitem deduzi-lo: endpoints contém um Endpoint. Dois objetos com as mesmas chaves e tipos compartilham uma declaração, então billingAddress e shippingAddress viram Address. Um nome já ocupado, ou que o TypeScript já usa, como Date ou Record, recebe o nome do pai na frente ou um número no final.',
      },
      {
        q: 'O que os tipos não conseguem me dizer?',
        a: 'Tudo o que um único documento não mostra. Datas são strings em JSON e continuam como string, um campo de status vira string em vez de uma lista de valores permitidos, e um objeto usado como tabela de consulta é escrito chave por chave em vez de virar um Record. Os tipos também não verificam nada enquanto seu programa roda. Para verificar documentos, use um JSON Schema e o validador.',
      },
      {
        q: 'Devo escolher interface ou type?',
        a: 'Para descrever JSON, os dois funcionam quase igual. Uma interface pode ser estendida e dá mensagens de erro um pouco mais claras. Um alias de tipo não pode ser ampliado por acidente em outro lugar, e pode ser passado onde se espera um Record<string, unknown>. Se o seu projeto já usa um deles, escolha esse.',
      },
      {
        q: 'Meu JSON é enviado?',
        a: 'Não. Os tipos são gerados por JavaScript rodando em um Web Worker na sua própria aba. Nenhum servidor nem modelo de IA participa, e funciona com a rede desconectada.',
      },
    ],
    keywords: [
      'json para typescript',
      'converter json para typescript',
      'json to typescript',
      'gerar interface typescript a partir de json',
      'json para interface typescript',
      'json to ts',
    ],
  },

  'json-share': {
    name: 'Compartilhar JSON',
    tagline: 'Transforme JSON em um link, com frase secreta opcional',
    does: ['Nada é enviado', 'Frase secreta opcional', 'Validade opcional', 'Funciona offline'],
    title: 'Compartilhar JSON — envie um documento por link',
    description:
      'Compartilhe JSON por link, grátis e sem enviar nada a um servidor. Adicione uma frase secreta e uma data de validade, se precisar. Tudo no navegador.',
    overview:
      'Cole seu JSON, clique em Criar link e mande o link para quem precisa dele. O documento viaja dentro do próprio link, então nada é enviado a um servidor. Se for privado, adicione uma frase secreta e, se quiser, uma data de validade.',
    faqs: [
      {
        q: 'Meu JSON fica guardado em um servidor?',
        a: 'Não. O documento vai embalado no próprio link, e o navegador de quem recebe o desembala dali. Ele nunca chega até nós, então não temos nada para guardar. Você pode desligar a internet e ainda assim criar um link.',
      },
      {
        q: 'Para que serve a frase secreta?',
        a: 'Ela tranca o documento antes de ele entrar no link, e quem recebe precisa digitar a mesma frase para vê-lo. Sem ela, qualquer pessoa que conseguir o link pode ler o documento. Quem tem o link pode continuar tentando adivinhar, então uma frase mais longa é mais segura: três ou quatro palavras sem relação entre si funcionam bem.',
      },
      {
        q: 'O que acontece quando um link expira?',
        a: 'Esta página deixa de abri-lo, mesmo com a frase certa. O link não é apagado, e a data é conferida com o relógio do aparelho de quem o abre, então uma pessoa determinada que saiba a frase poderia contornar isso. Se você compartilhou uma senha ou uma chave, troque-a depois.',
      },
      {
        q: 'Posso cancelar um link depois de enviá-lo?',
        a: 'Não. Não temos uma cópia, então não há nada que possamos desativar. Quem abrir o documento também pode copiá-lo. Se talvez você queira que um link pare de funcionar mais tarde, defina uma data de validade antes de criá-lo.',
      },
      {
        q: 'Esta página salva meu JSON?',
        a: 'O que você digita fica neste navegador, para não se perder ao recarregar. Clique em Limpar para remover. Esta página esquece um link que você abriu quando você fecha a aba, e nunca salva frases secretas. Mesmo assim, o histórico do navegador pode guardar o link. Se o link não tiver frase secreta, qualquer pessoa que use este navegador poderá abri-lo de novo. Em um computador compartilhado, apague-o do histórico.',
      },
    ],
    keywords: [
      'compartilhar json',
      'compartilhar json online',
      'enviar json por link',
      'link json',
      'proteger json com senha',
      'share json',
      'compartilhar json sem upload',
    ],
  },
  'jwt-decoder': {
    name: 'Decodificador JWT',
    tagline: 'Leia as claims de um token e prove sua assinatura',
    does: [
      'Cabeçalho e payload',
      'Expiração em palavras simples',
      'Verificação de assinatura',
      'Segredo ou chave pública',
    ],
    title: 'Decodificador JWT — decodifique e verifique',
    description:
      'Decodificador JWT gratuito. Leia o cabeçalho, o payload e a expiração de um JSON Web Token, e verifique sua assinatura. Token e chave nunca saem do seu navegador.',
    overview:
      'Um decodificador de JWT que divide um token nas suas três partes, decodifica o cabeçalho e o payload, e lista cada claim em palavras simples — com expiração, “não antes de” e data de emissão mostradas como datas reais em vez de segundos desde 1970. Access tokens e ID tokens de um provedor OAuth 2.0 ou OpenID Connect também são JWTs, então são lidos aqui exatamente do mesmo jeito. Ele também verifica a assinatura: cole o segredo compartilhado para um algoritmo HS ou uma chave pública para RS, PS ou ES, e a checagem roda na própria WebCrypto do seu navegador. Nem o token nem a chave são enviados a lugar nenhum, e a chave nem sequer é salva neste navegador.',
    faqs: [
      {
        q: 'É seguro colar um JWT real neste decodificador?',
        a: 'Sim. O token é decodificado por JavaScript na sua própria aba e não existe backend para onde enviá-lo — desconecte da rede e o decodificador continua funcionando. Com JWTs isso importa mais do que com quase qualquer outro dado: um token é uma credencial viva, e colá-lo num site que o envia para um servidor entrega tudo aquilo que ele concede.',
      },
      {
        q: 'Ele decodifica um access token, um ID token ou um bearer token?',
        a: 'Normalmente, sim — esses nomes dizem para que um token serve, não como ele é construído. OAuth 2.0 e OpenID Connect não definem um formato próprio, então o access token e o ID token que a maioria dos provedores emite são JWTs comuns e são decodificados aqui como qualquer outro. Um prefixo Bearer copiado junto de um cabeçalho Authorization é removido para você, assim como aspas em volta e quebras de linha soltas. Refresh tokens são a exceção comum — veja a próxima pergunta.',
      },
      {
        q: 'Meu access token não decodifica. O que há de errado?',
        a: 'O mais provável é que seja um token opaco, e não um JWT. Nada no OAuth 2.0 exige que o cliente consiga ler um access token, e muitos provedores emitem um identificador aleatório que só significa algo para o emissor, que o resolve por um endpoint de introspecção de token. O formato é o teste rápido: um JWT são três segmentos base64url separados por pontos e quase sempre começa com eyJ. Se o seu não tem pontos, não há claims dentro para ler, e nenhum decodificador consegue inventá-las. Refresh tokens e tokens de sessão opacos se comportam da mesma forma por design — são feitos para ser apresentados, não inspecionados.',
      },
      {
        q: 'Decodificar um JWT significa que ele é válido?',
        a: 'Não, e a diferença importa. O cabeçalho e o payload são codificados em base64url, não criptografados, então qualquer um com o token consegue lê-los — por isso um JWT nunca é lugar para guardar segredo. Só conferir a assinatura contra a chave certa diz que o token é legítimo, que não foi alterado e que dá para confiar nas suas claims.',
      },
      {
        q: 'Quais algoritmos de assinatura ele consegue verificar?',
        a: 'HS256, HS384 e HS512 com um segredo compartilhado, e RS256/384/512, PS256/384/512 e ES256/384/512 com uma chave pública informada como bloco PEM, JWK avulso ou JWKS inteiro — caso em que o kid do token escolhe a chave. A verificação usa a WebCrypto embutida no navegador, então nenhum material de chave é enviado para lugar algum.',
      },
      {
        q: 'Minha chave ou meu segredo de assinatura ficam guardados?',
        a: 'Não. A maioria das ferramentas do site salva sua entrada no localStorage para que um refresh não perca seu trabalho; a chave de verificação é deliberadamente excluída disso. Ela fica na memória, é usada para a checagem e some quando você sai da página.',
      },
      {
        q: 'Por que meu token aparece como expirado?',
        a: 'A claim exp é um NumericDate — segundos desde 1970 — e o decodificador a mostra como data real ao lado de há quanto tempo ela passou. Um token expirado é a causa mais comum de um 401 repentino numa API que funcionava um instante antes. Uma claim nbf no futuro faz o mesmo pela outra ponta.',
      },
    ],
    keywords: [
      'decodificador jwt',
      'decodificar jwt',
      'verificar assinatura jwt',
      'jwt decoder português',
      'json web token decodificar',
      'jwt decoder online grátis',
      'decodificar jwt sem enviar o token',
    ],
  },

  'jwt-encoder': {
    name: 'Codificador JWT',
    tagline: 'Monte um token a partir de claims e assine de verdade',
    does: [
      'Cabeçalho e payload',
      'HS / RS / PS / ES',
      'Presets de expiração',
      'Assina com WebCrypto',
    ],
    title: 'Codificador JWT — monte e assine um token',
    description:
      'Codificador JWT gratuito. Monte um JSON Web Token com suas próprias claims e assine com HS, RS, PS ou ES. A chave nunca sai do seu navegador.',
    overview:
      'Um codificador de JWT que produz um token de fato assinado, não um sósia em base64. Escreva o cabeçalho e o payload como JSON, escolha um algoritmo e cole o segredo compartilhado para um algoritmo HS ou uma chave privada PKCS#8 para RS, PS ou ES — a assinatura é calculada pela própria WebCrypto do seu navegador. Expiração, emissão e “não antes de” podem ser carimbados a partir de presets, então você nunca mais converte um epoch na mão.',
    faqs: [
      {
        q: 'É seguro colar uma chave de assinatura neste codificador?',
        a: 'A chave é usada na sua própria aba e descartada: nunca é gravada no armazenamento, e não há backend que pudesse recebê-la. Dito isso, uma chave de assinatura é o segredo mais perigoso de qualquer sistema que use JWT, porque quem a tiver pode gerar tokens que seus serviços vão aceitar. Para uma chave de produção, gerar tokens no seu próprio ambiente continua sendo o melhor hábito; esta ferramenta foi feita para desenvolvimento, testes e aprendizado.',
      },
      {
        q: 'Com quais algoritmos ele consegue assinar?',
        a: 'HS256, HS384 e HS512 com um segredo compartilhado, e RS256/384/512, PS256/384/512 e ES256/384/512 com uma chave privada em bloco PEM PKCS#8 ou como JWK privado. Ele também produz o token não protegido com `alg: none`, claramente marcado como algo que não prova nada, porque reproduzir um é justamente como se testa que o seu verificador o rejeita.',
      },
      {
        q: 'Por que ele recusa meu segredo curto?',
        a: 'A RFC 7518 exige uma chave HMAC pelo menos tão longa quanto o hash: 32 bytes para HS256, 48 para HS384 e 64 para HS512. Navegadores assinam tranquilamente com um segredo de quatro caracteres, e o token resultante pode ser quebrado offline em segundos. O codificador bloqueia isso por padrão e deixa você ignorar a regra, já que reproduzir um token fraco às vezes é exatamente a tarefa.',
      },
      {
        q: 'Ele pode sobrescrever o algoritmo do meu cabeçalho?',
        a: 'Ele sempre escreve `alg` a partir do algoritmo que você escolheu, e isso é deliberado. Um cabeçalho que declara um algoritmo sobre uma assinatura feita com outro não é um token: é o ponto de partida da vulnerabilidade de JWT mais conhecida. Qualquer outro campo de cabeçalho que você escrever — `kid`, `cty`, o que for — é mantido exatamente como digitado.',
      },
      {
        q: 'Como defino a expiração?',
        a: 'Aperte um dos presets de expiração e `iat`, `exp` e, opcionalmente, `nbf` são carimbados no payload como segundos NumericDate, todos a partir do mesmo instante, para que não discordem nem por um segundo. Você também pode digitar os números; o codificador não exige os presets.',
      },
    ],
    keywords: [
      'codificador jwt',
      'gerador jwt',
      'criar jwt',
      'assinar jwt online',
      'gerador json web token',
      'gerar token jwt online',
      'assinar jwt hs256 online',
    ],
  },

  'text-counter': {
    name: 'Contador de texto',
    tagline: 'Palavras, caracteres, frases e parágrafos de uma vez',
    does: [
      'Palavras e caracteres',
      'Frases e parágrafos',
      'Tempo de leitura',
      'Frequência de palavras',
    ],
    title: 'Contador de palavras e caracteres',
    description:
      'Contador de palavras e caracteres gratuito. Conta palavras, caracteres, frases e parágrafos enquanto você digita, com tempo de leitura. No seu navegador.',
    overview:
      'Um contador de palavras que conta tudo de uma vez — palavras, caracteres com e sem espaços, frases, parágrafos, linhas e bytes UTF-8 — e se atualiza enquanto você digita. Ele também estima o tempo de leitura e de leitura em voz alta, acompanha os limites contra os quais as pessoas realmente escrevem, e lista as palavras que você mais usou. A contagem usa a segmentação de texto Unicode do próprio navegador, então japonês e chinês são contados por palavra em vez de aparecerem como uma única palavra enorme, e contrações não são partidas em duas.',
    faqs: [
      {
        q: 'Como ele conta palavras em japonês ou chinês?',
        a: 'Corretamente, o que a maioria dos contadores não faz. Japonês e chinês não separam palavras com espaços, então contar dividindo por espaços transforma um parágrafo inteiro em uma única palavra. Esta ferramenta usa a segmentação de texto Unicode embutida no navegador, que sabe onde as palavras de fato terminam em qualquer escrita, e mede o tempo de leitura de CJK em caracteres por minuto em vez de palavras por minuto.',
      },
      {
        q: 'O que conta como frase ou como parágrafo?',
        a: 'A frase é decidida pelas regras Unicode de quebra de frase, de modo que “Dr. Smith foi a Washington D.C. ontem” é uma frase e não três, e o ponto ideográfico é reconhecido. Um parágrafo é um bloco separado por uma linha vazia; se o texto não tiver nenhuma linha vazia, cada linha não vazia conta como um.',
      },
      {
        q: 'Como o tempo de leitura é calculado?',
        a: 'A 238 palavras por minuto para texto alfabético, que é a mediana da leitura silenciosa adulta de prosa geral, e a 400 caracteres por minuto para CJK. O tempo de fala usa os ritmos mais lentos que um apresentador realmente alcança, cerca de 140 palavras por minuto. São estimativas, não medições: texto técnico denso corre mais devagar que um romance.',
      },
      {
        q: 'Meu texto é enviado para algum lugar?',
        a: 'Não. A contagem é JavaScript rodando na sua própria aba, dentro de um Web Worker para que um documento longo não congele a página. Desconecte da rede e ela continua funcionando. Isso importa mais do que parece em um contador de texto, já que o que as pessoas contam costumam ser rascunhos, cartas de apresentação e textos não publicados.',
      },
      {
        q: 'Ele mostra a contagem de caracteres para o Twitter ou uma meta descrição?',
        a: 'Sim. O painel de limites acompanha os tetos contra os quais as pessoas costumam escrever — uma publicação de 280 caracteres, um SMS de 160, um título de página de 60 e uma meta descrição de 155 — e mostra quanto espaço resta em cada um. Os dois números de SEO são aproximações, já que o Google corta pela largura renderizada, não pela contagem de caracteres.',
      },
    ],
    keywords: [
      'contador de palavras',
      'contador de caracteres',
      'contar palavras online',
      'contador de frases',
      'contar parágrafos',
      'contar palavras e caracteres grátis',
      'calcular tempo de leitura',
    ],
  },

  'text-formatter': {
    name: 'Formatador de texto',
    tagline: 'Tire a bagunça de um texto que outra pessoa escreveu',
    does: [
      'Remover espaços extras',
      'Apagar linhas duplicadas',
      'Mudar maiúsculas',
      'Arrumar a pontuação',
    ],
    title: 'Formatador de texto — limpe texto bagunçado',
    description:
      'Formatador e limpador de texto gratuito. Remova espaços extras e linhas duplicadas, mude maiúsculas e arrume a pontuação. Roda no seu navegador.',
    overview:
      'Um formatador de texto que você conduz, e não um que decide por você. Cada operação é um interruptor — juntar espaços repetidos, tirar espaços no fim da linha, remover linhas duplicadas ou vazias, ordenar linhas, converter para maiúsculas, minúsculas, tipo título ou tipo frase, e arrumar a pontuação. Nada roda até você ligar, e a ferramenta informa exatamente o que cada interruptor mudou, então o resultado é algo para aceitar em vez de reler.',
    faqs: [
      {
        q: 'Ele corrige gramática?',
        a: 'Não, e diz isso em vez de fingir. Correção gramatical de verdade — concordância, tempo verbal, escolha de artigo — precisa de um servidor ou de um modelo de linguagem em WebAssembly, e este site não tem backend e sua Content-Security-Policy não permite WebAssembly. O que ele faz no lugar é a camada mecânica que as pessoas normalmente querem dizer: palavras repetidas, espaços faltando depois da pontuação, espaços antes da pontuação, aspas retas e maiúsculas. Isso é tipografia, onde a resposta certa é uma regra e não um julgamento.',
      },
      {
        q: 'O que “remover linhas duplicadas” mantém?',
        a: 'A primeira ocorrência de cada linha, na posição original, comparando a linha inteira de forma exata. Linhas vazias nunca são desduplicadas, já que são elas que separam os parágrafos e juntá-las reorganizaria o documento em um único bloco sem avisar.',
      },
      {
        q: 'Como o tipo título lida com siglas?',
        a: 'Ele não as toca. Qualquer palavra com uma maiúscula depois da primeira letra — JSON, iPhone, McCarthy — passa intacta, porque deixá-la minúscula para recapitalizar a inicial transformaria JSON em Json. As palavras menores do inglês, como “of” e “the”, só ficam em minúsculas na versão em inglês do site; aqui, toda palavra recebe maiúscula, porque essa lista não serve para o português.',
      },
      {
        q: 'Ele vai quebrar meu código, minhas URLs ou meus números decimais?',
        a: 'As regras de pontuação foram escritas justamente para evitar isso. Nunca se insere espaço depois de uma vírgula ou dois-pontos seguidos de dígito, então 1,5 e 12:30 sobrevivem. O ponto só ganha espaço entre uma sequência minúscula e uma maiúscula, o que deixa e.g., Node.js, 3.14 e utildock.dev intactos. A regra de aspas tipográficas pula tudo que estiver entre crases.',
      },
      {
        q: 'Meu texto é enviado para algum lugar?',
        a: 'Não. Cada transformação roda em um Web Worker dentro da sua própria aba, e não existe nenhum servidor nosso que pudesse receber o texto. Funciona com a rede desconectada.',
      },
    ],
    keywords: [
      'formatador de texto',
      'remover espaços extras',
      'remover linhas duplicadas',
      'limpar texto online',
      'mudar maiúsculas online',
      'remover linhas em branco online',
      'ordenar linhas alfabeticamente',
    ],
  },

  base64: {
    name: 'Codificar / decodificar Base64',
    tagline: 'Converta texto ou um arquivo em Base64, ou de volta',
    does: [
      'Textos e arquivos',
      'Padrão e seguro para URL',
      'URIs de dados',
      'Posição exata do erro',
    ],
    title: 'Codificar e decodificar Base64 online',
    description: 'Codifique e decodifique Base64 grátis online, em texto e arquivos. Com UTF-8, Base64 seguro para URL e URIs data:. Roda no seu navegador.',
    overview: 'Um conversor Base64 para textos e arquivos, nas duas direções. Acentos, emojis e qualquer escrita chegam intactos, uma entrada com erro é apontada com linha e coluna, e um resultado que não é texto é oferecido como arquivo em vez de aparecer como caracteres sem sentido. A conversão roda nesta aba, então nada é enviado.',
    faqs: [
      {
        q: 'Base64 é criptografia?',
        a: 'Não. Ele escreve os mesmos dados com 64 caracteres inofensivos, e qualquer pessoa pode desfazer isso sem chave. Uma senha em um cabeçalho Authorization do tipo Basic está praticamente legível. Use Base64 para passar dados por sistemas que só aceitam texto, nunca para escondê-los.',
      },
      {
        q: 'Qual a diferença entre o Base64 padrão e o seguro para URL?',
        a: 'Dois caracteres. O alfabeto padrão usa + e /, que têm significado próprio em uma URL. O seguro para URL usa - e _ no lugar, e muitas vezes omite o = do final. O decodificador lê os dois sem que você precise indicar qual é.',
      },
      {
        q: 'O que o decodificador aceita?',
        a: 'Os dois alfabetos, preenchimento ausente, espaços e quebras de linha. Também lê URIs data:, blocos PEM como certificados e um valor copiado com o prefixo Basic. Qualquer outra coisa é um erro, com linha e coluna. Ele não pula caracteres desconhecidos, porque o resultado sairia errado sem nenhum sinal.',
      },
      {
        q: 'Por que meu resultado não é mostrado?',
        a: 'Porque não é texto UTF-8. Pode ser uma imagem, um arquivo compactado, dados criptografados ou texto em uma codificação mais antiga, como Latin-1. Mostrado como texto, não faria sentido. Por isso você recebe o tamanho e um download com os bytes exatos.',
      },
      {
        q: 'Qual pode ser o tamanho do arquivo?',
        a: 'Até 100 MB. O trabalho é feito em um Web Worker, então a página continua respondendo, e um resultado longo é mostrado só em parte. Base64 é cerca de um terço maior que o original, então uma URI data: só faz sentido para arquivos pequenos.',
      },
      {
        q: 'O que eu insiro é enviado ou salvo?',
        a: 'Nem um nem outro. A conversão é JavaScript na sua própria aba e funciona com a rede desconectada. Como Base64 muitas vezes contém credenciais, a entrada também não é salva neste navegador: recarregar a página a apaga. Só as opções são lembradas.',
      },
    ],
    keywords: [
      'codificar base64',
      'decodificar base64',
      'base64 para texto',
      'converter arquivo em base64',
      'imagem para base64',
      'base64 decode online',
      'conversor base64',
    ],
  },

  'url-encoder': {
    name: 'Codificar / decodificar URL',
    tagline: 'Codifique um valor ou uma URL, ou decodifique',
    does: [
      'Componente ou URL inteira',
      '+ como espaço',
      'Posição exata do erro',
      'Parâmetros listados',
    ],
    title: 'Codificar e decodificar URL online',
    description: 'Codifique e decodifique URLs grátis online. Converta um valor ou a URL inteira e leia os parâmetros da query. Roda no seu navegador.',
    overview: 'Um codificador e decodificador de URL que deixa clara a pergunta de sempre: você está codificando um valor ou uma URL inteira? Ele segue as funções embutidas no JavaScript, diz onde está uma sequência % com erro e lista os parâmetros de uma URL de forma legível. A conversão roda nesta aba, então nada é enviado.',
    faqs: [
      {
        q: 'Uso encodeURI ou encodeURIComponent?',
        a: 'Para um valor que vai dentro de uma URL, use Componente, que funciona como encodeURIComponent. Ele também escapa &, = e /, então o valor não consegue quebrar a URL. Para uma URL completa que só contém espaços ou acentos, use URL inteira, que funciona como encodeURI e deixa esses caracteres como estão.',
      },
      {
        q: 'Um espaço é %20 ou +?',
        a: '%20 está certo em qualquer parte da URL. Um + só significa espaço em dados de formulário, o que inclui a maioria das query strings. Em um caminho, é um sinal de mais comum. Ligue “+ como espaço” quando trabalhar com dados de formulário. Um sinal de mais de verdade passa a ser escrito %2B.',
      },
      {
        q: 'Por que meu texto não pode ser decodificado?',
        a: 'Ou um % não é seguido de dois dígitos hexadecimais, como em “100% certo”, ou as sequências não são UTF-8. Por exemplo, %E9 é um é na antiga codificação Latin-1, enquanto UTF-8 escreve %C3%A9. A ferramenta dá a linha e a coluna da primeira.',
      },
      {
        q: 'Por que aparece %2520 na minha URL?',
        a: 'Ela foi codificada duas vezes. Um espaço virou %20, e depois o próprio % virou %25. Decodifique duas vezes para recuperar o espaço. Quando você codifica um texto que já contém sequências, a ferramenta avisa.',
      },
      {
        q: 'Minha URL é enviada ou salva?',
        a: 'Nem um nem outro. A conversão é JavaScript na sua própria aba, e a URL nunca é aberta. Como query strings muitas vezes contêm tokens, a entrada também não é salva neste navegador: recarregar a página a apaga. Só as opções são lembradas.',
      },
    ],
    keywords: [
      'codificar url',
      'decodificar url',
      'url encode online',
      'url decode online',
      'codificação por porcentagem',
      'encodeuricomponent',
      'parâmetros de url',
    ],
  },
};
