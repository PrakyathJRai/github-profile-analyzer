const axios = require("axios");
const db = require("../config/db");

// Analyze GitHub Profile
const analyzeProfile = async (req, res) => {
  try {
    const { username } = req.params;

    const response = await axios.get(
      `https://api.github.com/users/${username}`
    );

    const user = response.data;

    const sql = `
      INSERT INTO github_profiles
      (username, name, followers, following, public_repos,
       avatar_url, profile_url, created_at)
      VALUES (?,?,?,?,?,?,?,?)
      ON DUPLICATE KEY UPDATE
      name=VALUES(name),
      followers=VALUES(followers),
      following=VALUES(following),
      public_repos=VALUES(public_repos),
      avatar_url=VALUES(avatar_url),
      profile_url=VALUES(profile_url),
      created_at=VALUES(created_at)
    `;

    db.query(
      sql,
      [
        user.login,
        user.name,
        user.followers,
        user.following,
        user.public_repos,
        user.avatar_url,
        user.html_url,
        user.created_at.split("T")[0],
      ],
      (err) => {
        if (err)
          return res.status(500).json({ error: err.message });

        res.json({
          message: "Profile analyzed successfully",
          profile: user,
        });
      }
    );
  } catch (error) {
    res.status(404).json({
      message: "GitHub user not found",
    });
  }
};

// Get All Profiles
const getProfiles = (req, res) => {
  db.query(
    "SELECT * FROM github_profiles",
    (err, results) => {
      if (err)
        return res.status(500).json({ error: err.message });

      res.json(results);
    }
  );
};

// Get Single Profile
const getProfile = (req, res) => {
  db.query(
    "SELECT * FROM github_profiles WHERE username=?",
    [req.params.username],
    (err, results) => {
      if (err)
        return res.status(500).json({ error: err.message });

      if (results.length === 0)
        return res.status(404).json({
          message: "Profile not found",
        });

      res.json(results[0]);
    }
  );
};

module.exports = {
  analyzeProfile,
  getProfiles,
  getProfile,
};