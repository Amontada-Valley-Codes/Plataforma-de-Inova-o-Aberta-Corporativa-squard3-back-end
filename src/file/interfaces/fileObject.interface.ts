export interface FileObject {
  path: string;       // Caminho completo no servidor
  filename: string;   // Nome único do arquivo
  url: string;        // URL de acesso público (assumindo que você sirva estaticamente)
}