// Microsoft Partner Center publisher-domain verification for Node Desk.
// Served at /.well-known/microsoft-identity-association.json
export const dynamic = "force-static";

export function GET() {
  return Response.json({
    associatedApplications: [
      {
        applicationId: "2fc4071c-961b-4165-bfdd-a45e62e84b76",
      },
    ],
  });
}
