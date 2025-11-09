import { useState, useContext } from "react";
import { makeRequest } from "../../axios";
import "./update.scss";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import { AuthContext } from "../../context/authContext";

const Update = ({ setOpenUpdate, user }) => {
  const [cover, setCover] = useState(null);
  const [profile, setProfile] = useState(null);
  const [texts, setTexts] = useState({
    email: user.email,
    password: user.password,
    name: user.name,
    city: user.city,
    website: user.website,
  });

  // ✅ Get Auth context
  const { setCurrentUser } = useContext(AuthContext);

  const upload = async (file, type) => {
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", type);
      const res = await makeRequest.post("/upload", formData);
      return res.data; // returns filename
    } catch (err) {
      console.log(err);
    }
  };

  const handleChange = (e) => {
    setTexts((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const queryClient = useQueryClient();

  const mutation = useMutation(
    (updatedUser) => makeRequest.put("/users", updatedUser),
    {
      onSuccess: (res) => {
        // ✅ update AuthContext immediately
        setCurrentUser(res.data);

        // optional: refetch any React Query user data
        queryClient.invalidateQueries(["user"]);

        // close modal
        setOpenUpdate(false);
      },
    }
  );

  const handleClick = async (e) => {
    e.preventDefault();

    const coverUrl = cover ? await upload(cover, "cover") : user.coverPic;
    const profileUrl = profile ? await upload(profile, "profile") : user.profilePic;

    mutation.mutate({ ...texts, coverPic: coverUrl, profilePic: profileUrl });

    // cleanup
    setCover(null);
    setProfile(null);
  };

  return (
    <div className="update">
      <div className="wrapper">
        <h1>Update Your Profile</h1>
        <form>
          <div className="files">
            <label htmlFor="cover">
              <span>Cover Picture</span>
              <div className="imgContainer">
                <img
                  src={cover ? URL.createObjectURL(cover) : "/upload/" + user.coverPic}
                  alt=""
                />
                <CloudUploadIcon className="icon" />
              </div>
            </label>
            <input
              type="file"
              id="cover"
              style={{ display: "none" }}
              onChange={(e) => setCover(e.target.files[0])}
            />

            <label htmlFor="profile">
              <span>Profile Picture</span>
              <div className="imgContainer">
                <img
                  src={profile ? URL.createObjectURL(profile) : "/upload/" + user.profilePic}
                  alt=""
                />
                <CloudUploadIcon className="icon" />
              </div>
            </label>
            <input
              type="file"
              id="profile"
              style={{ display: "none" }}
              onChange={(e) => setProfile(e.target.files[0])}
            />
          </div>

          <label>Email</label>
          <input type="text" value={texts.email} name="email" onChange={handleChange} />
          <label>Password</label>
          <input type="text" value={texts.password} name="password" onChange={handleChange} />
          <label>Name</label>
          <input type="text" value={texts.name} name="name" onChange={handleChange} />
          <label>Country / City</label>
          <input type="text" name="city" value={texts.city} onChange={handleChange} />
          <label>Website</label>
          <input type="text" name="website" value={texts.website} onChange={handleChange} />
          <button onClick={handleClick}>Update</button>
        </form>

        <button className="close" onClick={() => setOpenUpdate(false)}>
          Close
        </button>
      </div>
    </div>
  );
};

export default Update;
