package com.languagelearning.controller;

import com.languagelearning.model.Level;
import com.languagelearning.service.LevelService;

import jakarta.inject.Inject;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;

import java.sql.SQLException;
import java.util.List;

@Path("/languages/{languageId}/levels")
public class LevelController {

    @Inject
    private LevelService levelService;

    @GET
    @Produces(MediaType.APPLICATION_JSON)
    public List<Level> getLevelsByLanguageId(
            @PathParam("languageId") Integer languageId) throws SQLException {

        return levelService.getLevelsByLanguageId(languageId);
    }
}