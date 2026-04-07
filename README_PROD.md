# PachaNova - Guía de Preparación para Producción

Este documento detalla los pasos críticos para transicionar la plataforma PachaNova de un entorno de desarrollo/sandbox a una infraestructura de producción institucional.

## 1. Configuración de Secretos (Live Keys)

Sustituya las variables de entorno actuales en el panel de **Secrets** de AI Studio por las credenciales de producción:

### Pasarela de Pagos (Stripe)
- `STRIPE_SECRET_KEY`: Utilice la clave secreta de "Live Mode" de su dashboard de Stripe.
- `STRIPE_WEBHOOK_SECRET`: Configure un nuevo endpoint de webhook en Stripe apuntando a `https://<su-app-url>/api/webhooks/stripe` y obtenga el secreto de firma.

### Tesorería y Banca (Mercury & Brex)
- `MERCURY_API_TOKEN`: Genere un token de producción con permisos de lectura/escritura para transferencias SWIFT.
- `BREX_API_TOKEN`: Configure un token con permisos para emisión de tarjetas virtuales en el entorno live.

### Infraestructura Blockchain (Polygon)
- `POLYGON_RPC_URL`: Utilice un nodo RPC de alta disponibilidad. Se recomienda **Google Cloud Blockchain Node Engine** para Polygon Mainnet.
- `ADMIN_PRIVATE_KEY`: La clave privada de la billetera que posee los roles de `MINTER_ROLE` y `WHITELIST_ADMIN` en los contratos ERC-3643. **Nunca comparta esta clave.**
- `IDENTITY_REGISTRY_ADDRESS`: Dirección del contrato Identity Registry desplegado en Mainnet.
- `PACHA_TOKEN_ADDRESS`: Dirección del contrato del Token $PACHA desplegado en Mainnet.

## 2. Firebase y Seguridad
- **Reglas de Firestore**: Asegúrese de que `firestore.rules` esté desplegado. Las reglas actuales ya protegen los datos basándose en el rol de administrador y la propiedad del usuario.
- **Dominios Autorizados**: Añada el dominio de producción de la aplicación en la consola de Firebase -> Authentication -> Settings -> Authorized Domains.

## 3. Verificación de Identidad (KYC/AML)
- El sistema utiliza **Gemini 3.1 Pro** con **Google Search Grounding**. Asegúrese de que la cuota de la API de Google AI Studio sea suficiente para el volumen de usuarios esperado.
- Para una producción de escala masiva, considere integrar un proveedor de KYC de terceros (como Jumio o Onfido) como respaldo adicional al agente de IA.

## 4. Despliegue
La aplicación está diseñada para ejecutarse en contenedores (Cloud Run). El comando de inicio es `npm start`, el cual ejecuta el servidor Express optimizado que sirve los activos estáticos de React y gestiona las APIs de backend.

---
**PachaNova Asset Management**
*Transformando el Real Estate a través de la Tokenización.*
