export default async function Page() {

    return (
        <div id="addPost-container">
            <h1>Dashboard</h1>
            <div id="pfp">
                {/* will have img src of user pfp */}
            </div>
            <form id="addPost-form">
                <div id="addPost">
                    <textarea placeholder="What's on your mind?"></textarea>
                </div>
                <div>
                    <button id="addPost-photo">Photo</button>
                    <br></br>
                    <button id="addPost-video">Video</button>
                    <br></br>
                    <button type="submit">Post</button>
                </div>
            </form>

        </div>
    );
}