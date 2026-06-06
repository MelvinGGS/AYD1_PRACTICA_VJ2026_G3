package middlewares

import (
	"context"
	"net/http"
	"os"
	"strings"

	"github.com/golang-jwt/jwt/v5"
)

// ContextKey define un tipo personalizado para las claves del contexto
type ContextKey string

const (
	ContextUserID   ContextKey = "id_usuario"
	ContextUserRole ContextKey = "rol"
)

// ValidarJWT es el interceptor que verifica el token en cada petición
func ValidarJWT(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		// 1. Obtener el header Authorization
		authHeader := r.Header.Get("Authorization")
		if authHeader == "" {
			http.Error(w, "Se requiere token de autorización", http.StatusUnauthorized)
			return
		}

		// 2. Verificar que tenga el formato "Bearer <token>"
		partes := strings.Split(authHeader, " ")
		if len(partes) != 2 || partes[0] != "Bearer" {
			http.Error(w, "Formato de token inválido", http.StatusUnauthorized)
			return
		}

		tokenString := partes[1]

		// 3. Parsear y validar el token
		secretoJWT := os.Getenv("JWT_SECRET")
		token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
			// Validar el método de firma por seguridad
			if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
				return nil, http.ErrAbortHandler
			}
			return []byte(secretoJWT), nil
		})

		if err != nil || !token.Valid {
			http.Error(w, "Token inválido o expirado", http.StatusUnauthorized)
			return
		}

		// 4. Extraer los datos (claims) del token
		if claims, ok := token.Claims.(jwt.MapClaims); ok {
			// Inyectar los datos en el contexto de la petición
			ctx := context.WithValue(r.Context(), ContextUserID, claims["id_usuario"])
			ctx = context.WithValue(ctx, ContextUserRole, claims["rol"])
			
			// Pasar la petición al siguiente handler con el nuevo contexto
			next.ServeHTTP(w, r.WithContext(ctx))
		} else {
			http.Error(w, "Error al procesar el token", http.StatusUnauthorized)
			return
		}
	}
}

// SoloAdmin verifica que el rol inyectado en el contexto sea de administrador
// NOTA: Debe ejecutarse SIEMPRE después de ValidarJWT
func SoloAdmin(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		rol, ok := r.Context().Value(ContextUserRole).(string)
		if !ok || rol != "administrador" {
			http.Error(w, "Acceso denegado: se requieren permisos de administrador", http.StatusForbidden)
			return
		}
		next.ServeHTTP(w, r)
	}
}