import { LINK } from "../../utils/api";

export async function getProjectClaims(idTokenResult) {
    const claims = idTokenResult.claims || {};
    const response = await fetch(`${LINK}/farm-applicacoes/project-access/me/`, {
        headers: { Authorization: `Bearer ${idTokenResult.token}` },
    });
    if (!response.ok) throw new Error("Não foi possível atualizar as permissões de projetos.");
    const data = await response.json();
    if (!Array.isArray(data.projetosLiberados)) throw new Error("Permissões de projetos inválidas.");
    return { ...claims, projetosLiberados: data.projetosLiberados };
}
