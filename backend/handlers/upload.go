package handlers

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"
)

func UploadHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		return
	}

	// Limite de 10 MB para archivos
	err := r.ParseMultipartForm(10 << 20)
	if err != nil {
		http.Error(w, "Error al procesar el formulario multipart: "+err.Error(), http.StatusBadRequest)
		return
	}

	file, handler, err := r.FormFile("file")
	if err != nil {
		http.Error(w, "Archivo no encontrado en el campo 'file': "+err.Error(), http.StatusBadRequest)
		return
	}
	defer file.Close()

	// Validar extensión del archivo
	ext := filepath.Ext(handler.Filename)
	extLower := strings.ToLower(ext)
	
	// Permitir solo: txt para comprobantes, jpg/jpeg/png/gif/webp para imágenes
	allowedExts := map[string]bool{
		".txt":   true,
		".jpg":   true,
		".jpeg":  true,
		".png":   true,
		".gif":   true,
		".webp":  true,
	}
	
	if !allowedExts[extLower] {
		http.Error(w, "Tipo de archivo no permitido. Use: txt, jpg, jpeg, png, gif, webp", http.StatusBadRequest)
		return
	}

	// Crear carpeta uploads si no existe
	uploadsDir := "./uploads"
	if _, err := os.Stat(uploadsDir); os.IsNotExist(err) {
		err = os.Mkdir(uploadsDir, 0755)
		if err != nil {
			http.Error(w, "Error al crear directorio de subidas: "+err.Error(), http.StatusInternalServerError)
			return
		}
	}

	// Generar nombre de archivo unico
	filename := fmt.Sprintf("%d%s", time.Now().UnixNano(), extLower)
	filePath := filepath.Join(uploadsDir, filename)

	// Crear el archivo en disco
	dst, err := os.Create(filePath)
	if err != nil {
		http.Error(w, "Error al guardar el archivo: "+err.Error(), http.StatusInternalServerError)
		return
	}
	defer dst.Close()

	// Copiar contenido
	_, err = io.Copy(dst, file)
	if err != nil {
		http.Error(w, "Error al copiar el archivo: "+err.Error(), http.StatusInternalServerError)
		return
	}

	// Retornar la URL del archivo
	// Obtenemos el puerto de las variables de entorno o usamos 3001 por defecto
	port := os.Getenv("SERVER_PORT")
	if port == "" {
		port = "3001"
	}
	fileURL := fmt.Sprintf("http://localhost:%s/uploads/%s", port, filename)

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"url": fileURL})
}
