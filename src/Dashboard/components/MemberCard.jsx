const MemberCard = ({ member, onUploadPhoto, onUploadDocs }) => {
  return (
    <div className="w-80 bg-white p-4 border rounded-lg">
      <div className="flex justify-center">
        <div className="w-24 h-24 rounded-full bg-black">
          {member.photo && <img src={member.photo} />}
        </div>
      </div>

      <h2 className="text-center font-semibold mt-2">
        {member.name}
      </h2>

      <p>Age: {member.age}</p>
      <p>DOB: {member.dob}</p>
      <p>Height: {member.height}</p>

      <input type="file" onChange={onUploadPhoto} />
      <input type="file" multiple onChange={onUploadDocs} />
    </div>
  );
};

export default MemberCard;
