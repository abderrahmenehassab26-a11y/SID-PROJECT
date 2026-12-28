package com.languagelearning.repository;

import com.languagelearning.model.Level;
import com.languagelearning.service.DatabaseConnectionService;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

@ApplicationScoped
public class LevelRepository {

    @Inject
    private DatabaseConnectionService connectionService;

    public List<Level> findByLanguageId(Integer languageId) throws SQLException {

        List<Level> levels = new ArrayList<>();

        String sql = "SELECT id, language_id, name FROM levels WHERE language_id = ?";

        try (Connection connection = connectionService.getConnection();
                PreparedStatement statement = connection.prepareStatement(sql)) {

            statement.setInt(1, languageId);

            try (ResultSet resultSet = statement.executeQuery()) {

                while (resultSet.next()) {

                    Level level = new Level();

                    level.setId(resultSet.getInt("id"));
                    level.setLanguageId(resultSet.getInt("language_id"));
                    level.setName(resultSet.getString("name"));

                    levels.add(level);
                }
            }
        }

        return levels;
    }

    public void createDefaultLevels(Integer languageId, Connection connection) throws SQLException {

        String sql = "INSERT INTO levels (language_id, name) VALUES (?, ?)";

        String[] levelNames = { "A1", "A2", "B1", "B2", "C1", "C2" };

        try (PreparedStatement statement = connection.prepareStatement(sql)) {

            for (String levelName : levelNames) {

                statement.setInt(1, languageId);
                statement.setString(2, levelName);

                statement.addBatch();
            }

            statement.executeBatch();
        }
    }
}