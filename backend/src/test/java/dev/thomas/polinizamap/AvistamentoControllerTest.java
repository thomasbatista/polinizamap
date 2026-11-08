// src/test/java/dev/thomas/polinizamap/AvistamentoControllerTest.java
package dev.thomas.polinizamap;

import dev.thomas.polinizamap.entity.Especie;
import dev.thomas.polinizamap.entity.Regiao;
import dev.thomas.polinizamap.enums.StatusConservacao;
import dev.thomas.polinizamap.repository.EspecieRepository;
import dev.thomas.polinizamap.repository.RegiaoRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class AvistamentoControllerTest extends BaseIntegrationTest {

    @Autowired
    private EspecieRepository especieRepository;

    @Autowired
    private RegiaoRepository regiaoRepository;

    private Long especieId;
    private Long regiaoId;

    @BeforeEach
    void setupDados() {
        Especie especie = especieRepository.save(Especie.builder()
                .nomePopular("Abelha Jataí")
                .nomeCientifico("Tetragonisca angustula")
                .statusConservacao(StatusConservacao.POUCO_PREOCUPANTE)
                .build());
        especieId = especie.getId();

        Regiao regiao = regiaoRepository.save(Regiao.builder()
                .nome("Centro")
                .cidade("São Paulo")
                .estado("SP")
                .build());
        regiaoId = regiao.getId();
    }

    // ---------- helpers ----------

    private String corpo(String descricao) {
        return """
                {
                    "especieId": %d,
                    "regiaoId": %d,
                    "latitude": -23.5505,
                    "longitude": -46.6333,
                    "descricao": "%s",
                    "dataHora": "2026-06-01T10:00:00"
                }
                """.formatted(especieId, regiaoId, descricao);
    }

    private Long registrarComoCidadao() throws Exception {
        String response = mockMvc.perform(post("/avistamentos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("Authorization", "Bearer " + tokenCidadao)
                        .content(corpo("Vista no jardim")))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        return objectMapper.readTree(response).get("id").asLong();
    }

    private void validarComoPesquisador(Long id, String status) throws Exception {
        mockMvc.perform(patch("/avistamentos/" + id + "/validar")
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("Authorization", "Bearer " + tokenPesquisador)
                        .content("""
                                {
                                    "status": "%s",
                                    "notaValidacao": "Analisado"
                                }
                                """.formatted(status)))
                .andExpect(status().isOk());
    }

    // ---------- registrar e validar ----------

    @Test
    void cidadaoDeveRegistrarAvistamento() throws Exception {
        mockMvc.perform(post("/avistamentos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("Authorization", "Bearer " + tokenCidadao)
                        .content("""
                                {
                                    "especieId": %d,
                                    "regiaoId": %d,
                                    "latitude": -23.5505,
                                    "longitude": -46.6333,
                                    "descricao": "Vista no jardim",
                                    "dataHora": "2026-06-01T10:00:00"
                                }
                                """.formatted(especieId, regiaoId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDENTE"));
    }

    @Test
    void pesquisadorDeveValidarAvistamento() throws Exception {
        // Registra
        String response = mockMvc.perform(post("/avistamentos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("Authorization", "Bearer " + tokenCidadao)
                        .content("""
                                {
                                    "especieId": %d,
                                    "regiaoId": %d,
                                    "latitude": -23.5505,
                                    "longitude": -46.6333,
                                    "dataHora": "2026-06-01T10:00:00"
                                }
                                """.formatted(especieId, regiaoId)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        Long id = objectMapper.readTree(response).get("id").asLong();

        // Valida
        mockMvc.perform(patch("/avistamentos/" + id + "/validar")
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("Authorization", "Bearer " + tokenPesquisador)
                        .content("""
                                {
                                    "status": "APROVADO",
                                    "notaValidacao": "Confirmado!"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APROVADO"));
    }

    @Test
    void cidadaoNaoDeveValidarAvistamento() throws Exception {
        mockMvc.perform(patch("/avistamentos/1/validar")
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("Authorization", "Bearer " + tokenCidadao)
                        .content("""
                                {
                                    "status": "APROVADO"
                                }
                                """))
                .andExpect(status().isForbidden());
    }

    // ---------- editar ----------

    @Test
    void autorDeveEditarAvistamentoPendente() throws Exception {
        Long id = registrarComoCidadao();

        mockMvc.perform(put("/avistamentos/" + id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("Authorization", "Bearer " + tokenCidadao)
                        .content(corpo("Descrição editada")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.descricao").value("Descrição editada"))
                .andExpect(jsonPath("$.status").value("PENDENTE"));
    }

    @Test
    void naoAutorNaoDeveEditarAvistamento() throws Exception {
        Long id = registrarComoCidadao();

        // o pesquisador não é o autor do avistamento
        mockMvc.perform(put("/avistamentos/" + id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("Authorization", "Bearer " + tokenPesquisador)
                        .content(corpo("Tentativa indevida")))
                .andExpect(status().isForbidden());
    }

    @Test
    void autorNaoDeveEditarAvistamentoJaValidado() throws Exception {
        Long id = registrarComoCidadao();
        validarComoPesquisador(id, "APROVADO");

        mockMvc.perform(put("/avistamentos/" + id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("Authorization", "Bearer " + tokenCidadao)
                        .content(corpo("Alterando depois de aprovado")))
                .andExpect(status().is4xxClientError());
    }

    @Test
    void editarAvistamentoInexistenteDeveRetornarNaoEncontrado() throws Exception {
        mockMvc.perform(put("/avistamentos/999999")
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("Authorization", "Bearer " + tokenCidadao)
                        .content(corpo("Não existe")))
                .andExpect(status().isNotFound());
    }

    // ---------- excluir ----------

    @Test
    void autorDeveExcluirAvistamentoPendente() throws Exception {
        Long id = registrarComoCidadao();

        mockMvc.perform(delete("/avistamentos/" + id)
                        .header("Authorization", "Bearer " + tokenCidadao))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/avistamentos/" + id)
                        .header("Authorization", "Bearer " + tokenCidadao))
                .andExpect(status().isNotFound());
    }

    @Test
    void autorNaoDeveExcluirAvistamentoJaValidado() throws Exception {
        Long id = registrarComoCidadao();
        validarComoPesquisador(id, "REJEITADO");

        mockMvc.perform(delete("/avistamentos/" + id)
                        .header("Authorization", "Bearer " + tokenCidadao))
                .andExpect(status().is4xxClientError());
    }

    @Test
    void naoAutorNaoDeveExcluirAvistamento() throws Exception {
        Long id = registrarComoCidadao();

        mockMvc.perform(delete("/avistamentos/" + id)
                        .header("Authorization", "Bearer " + tokenPesquisador))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminDeveExcluirQualquerAvistamento() throws Exception {
        Long id = registrarComoCidadao();
        validarComoPesquisador(id, "APROVADO");

        mockMvc.perform(delete("/avistamentos/" + id)
                        .header("Authorization", "Bearer " + tokenAdmin))
                .andExpect(status().isNoContent());
    }
}