// O 'fs' (File System) é um módulo interno do Node.js
// Vamos usá-lo no passo "L" (Load) para salvar nosso arquivo.
// O 'promises' garante que estamos usando a versão moderna (assíncrona) dele.
import fs from 'fs/promises';

/**
 * Esta é a nossa função principal do pipeline de ETL.
 * Usamos 'async' para podermos usar 'await' e lidar com a API.
 */
async function rodarPipeline() {
  
  console.log("--- (E) INICIANDO EXTRAÇÃO ---");

  // --- 1. "E" (Extract) ---
  // Vamos buscar os dados na API pública
  const urlApi = "https://jsonplaceholder.typicode.com/users";
  
  // Usamos 'await' para esperar a resposta da API
  const response = await fetch(urlApi);
  
  // Usamos 'await' de novo para esperar a tradução do JSON
  const usuariosBrutos = await response.json();
  
  console.log(`Dados brutos extraídos com sucesso. ${usuariosBrutos.length} usuários encontrados.`);
  
  
  console.log("\n--- (T) INICIANDO TRANSFORMAÇÃO ---");

  // --- 2. "T" (Transform) ---
  // Esta é a parte que seu amigo quer ver!
  
  // Usamos .map() para criar um NOVO array, transformando cada item
  const usuariosLimpos = usuariosBrutos.map((usuario) => {
    
    // Lógica de limpeza para o telefone usando .replace()
    // Vamos remover a parte da "extensão" (ex: "x56442")
    // A expressão regular / x\d+/ encontra um " x" seguido por um ou mais números
    const telefoneLimpo = usuario.phone.replace(/ x\d+/, '');

    // Retornamos um NOVO objeto, com a estrutura que queremos
    return {
      id: usuario.id,
      nome: usuario.username,
      email: usuario.email,
      telefone: telefoneLimpo, // Usamos o telefone limpo
      cidade: usuario.address.city, // "Achatamos" (flatten) o JSON
      nome_empresa: usuario.company.name // "Achatamos" (flatten) o JSON
    };
  });
  
  console.log("Dados transformados e limpos com sucesso!");

  // Bônus: Usando .forEach() (como seu amigo pediu)
  // Apenas para mostrar que sabemos usar, vamos imprimir os nomes
  console.log("\nVerificando nomes no array limpo com .forEach():");
  usuariosLimpos.forEach((usuario) => {
    console.log(`- ${usuario.nome}`);
  });


  console.log("\n--- (L) INICIANDO CARGA ---");

  // --- 3. "L" (Load) ---
  // Vamos salvar nosso array 'usuariosLimpos' em um novo arquivo JSON
  
  const nomeArquivoSaida = 'usuarios_limpos.json';
  
  // O JSON.stringify transforma nosso objeto JavaScript em um texto JSON
  // O 'null, 2' é um truque para formatar o JSON de forma legível (com indentação)
  await fs.writeFile(nomeArquivoSaida, JSON.stringify(usuariosLimpos, null, 2));
  
  console.log(`Pipeline concluído! Dados salvos em ${nomeArquivoSaida}`);
}

// --- Executa o pipeline ---
rodarPipeline().catch(console.error);