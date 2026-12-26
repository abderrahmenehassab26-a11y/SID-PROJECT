package com.languagelearning.controller;

import java.util.Optional;

import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.PathParam;

import com.languagelearning.model.Language;
import com.languagelearning.service.LanguageService;

import jakarta.inject.Inject;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;


import java.sql.SQLException;
import java.util.List;

import jakarta.ws.rs.POST;
import jakarta.ws.rs.PUT;
import jakarta.ws.rs.Consumes;

import jakarta.ws.rs.PATCH;


@Path("/languages")
public class LanguageController {

    @Inject
    private LanguageService languageService;

    @GET
    @Produces(MediaType.APPLICATION_JSON)
    public List<Language> getActiveLanguages() throws SQLException {
        return languageService.getActiveLanguages();
    }

    @GET
@Path("/{id}")
@Produces(MediaType.APPLICATION_JSON)
public Response getLanguageById(@PathParam("id") Integer id) throws SQLException {

    Optional<Language> language = languageService.getLanguageById(id);

    if (language.isPresent()) {
        return Response.ok(language.get()).build();
    }

    return Response.status(Response.Status.NOT_FOUND)
            .entity("Language not found")
            .build();
}

@POST
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public Response createLanguage(Language language) throws SQLException {

    Language createdLanguage = languageService.createLanguage(language);

    return Response.status(Response.Status.CREATED)
            .entity(createdLanguage)
            .build();
}

@PUT
@Path("/{id}")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public Response updateLanguage(
        @PathParam("id") Integer id,
        Language language) throws SQLException {

    language.setId(id);

    boolean updated = languageService.updateLanguage(language);

    if (updated) {
        return Response.ok(language).build();
    }

    return Response.status(Response.Status.NOT_FOUND)
            .entity("Language not found")
            .build();
}

@PATCH
@Path("/{id}/deactivate")
@Produces(MediaType.APPLICATION_JSON)
public Response deactivateLanguage(@PathParam("id") Integer id) throws SQLException {

    boolean deactivated = languageService.deactivateLanguage(id);

    if (deactivated) {
        return Response.ok("Language deactivated successfully").build();
    }

    return Response.status(Response.Status.NOT_FOUND)
            .entity("Language not found")
            .build();
}
}