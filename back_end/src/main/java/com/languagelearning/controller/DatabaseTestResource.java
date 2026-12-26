package com.languagelearning.controller;

import com.languagelearning.service.DatabaseConnectionService;
import jakarta.inject.Inject;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import java.sql.Connection;
import java.sql.SQLException;

@Path("/database-test")
public class DatabaseTestResource {

    @Inject
    private DatabaseConnectionService connectionService;

    @GET
    @Produces(MediaType.TEXT_PLAIN)
    public Response testConnection() {

        try (Connection connection = connectionService.getConnection()) {

            if (connection.isValid(5)) {
                return Response.ok("Database connection successful!").build();
            }

            return Response.serverError()
                    .entity("Database connection failed!")
                    .build();

        } catch (SQLException e) {

            return Response.serverError()
                    .entity("Database error: " + e.getMessage())
                    .build();
        }
    }
}
